import test from 'node:test';
import assert from 'node:assert/strict';
import { readTeam } from '../src/team.mjs';


const cloud = '/src/assets/team-cloud/';
const marker = 'Anleitung';
const profile = 'Name: A\r\nPosition: B\r\n';

test('Missing download fails, a deliberately empty team is valid', () => {
    assert.throws(() => readTeam({}, [], undefined), /Team-Download/);
    assert.throws(() => readTeam({}, [], ' '), /Team-Download/);
    assert.deepEqual(readTeam({}, [], marker), []);
});

test('Sort and update cloud profiles', () => {
    const profiles = {};
    const photos = [];
    for (let i = 120; i > 0; i--) {
        profiles[cloud + i + '/Profil.txt'] = profile;
        photos.push(cloud + i + '/Bild.JPG');
    }
    const team = readTeam(profiles, photos, marker);
    assert.equal(team.length, 120);
    assert.equal(team[9].imagePath, cloud + '10/Bild.JPG');
    profiles[cloud + '10/Profil.txt'] = 'Name: Ä\nPosition: C';
    assert.equal(readTeam(profiles, photos, marker)[9].name, 'Ä');
});

test('Reject incomplete or ambiguous profiles', () => {
    const file = cloud + '1/Profil.txt';
    const photos = [cloud + '1/Foto.png'];
    assert.throws(() => readTeam({}, photos, marker), /fehlt/);
    assert.throws(() => readTeam({ [file]: 'Name: A' }, photos, marker), /Position/);
    for (const images of [[], [...photos, cloud + '1/Foto.jpg']]) {
        assert.throws(() => readTeam({ [file]: profile }, images, marker), /genau ein Foto/);
    }
});
