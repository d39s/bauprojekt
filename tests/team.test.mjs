import test from 'node:test';
import assert from 'node:assert/strict';
import { readTeam } from '../src/team.mjs';

const local = '/src/assets/Team/1/';
const cloud = '/src/assets/team-cloud/';
const profile = 'Name: A\r\nPosition: B\r\n';

test('Cloud replaces local data, including an empty team', () => {
    const profiles = { [local + 'Profil.txt']: profile };
    const photos = [local + 'Foto.jpg'];
    assert.equal(readTeam(profiles, photos, false).length, 1);
    assert.deepEqual(readTeam(profiles, photos, true), []);
    for (let i = 120; i > 0; i--) {
        profiles[cloud + i + '/Profil.txt'] = profile;
        photos.push(cloud + i + '/Bild.JPG');
    }
    const team = readTeam(profiles, photos, true);
    assert.equal(team.length, 120);
    assert.equal(team[9].imagePath, cloud + '10/Bild.JPG');
    profiles[cloud + '10/Profil.txt'] = 'Name: Ä\nPosition: C';
    assert.equal(readTeam(profiles, photos, true)[9].name, 'Ä');
});

test('Reject incomplete or ambiguous profiles', () => {
    const file = local + 'Profil.txt';
    const photos = [local + 'Foto.png'];
    assert.throws(() => readTeam({}, photos, false), /fehlt/);
    assert.throws(() => readTeam({ [file]: 'Name: A' }, photos, false), /Position/);
    for (const images of [[], [...photos, local + 'Foto.jpg']]) {
        assert.throws(() => readTeam({ [file]: profile }, images, false), /genau ein Foto/);
    }
});
