// Jenkins supplies a complete snapshot. Never merge deleted members back in.
export function readTeam(profiles, photos, cloud) {
    const root = cloud ? '/src/assets/team-cloud/' : '/src/assets/Team/';
    const folders = new Map();
    for (const path of [...Object.keys(profiles), ...photos]) {
        if (!path.startsWith(root)) continue;
        const folder = path.slice(0, path.lastIndexOf('/'));
        if (!folders.has(folder)) folders.set(folder, []);
        if (!path.endsWith('/Profil.txt')) folders.get(folder).push(path);
    }

    return [...folders].sort(([a], [b]) => a.localeCompare(b, 'de', { numeric: true }))
        .map(([folder, images]) => {
            const file = folder + '/Profil.txt';
            const lines = profiles[file]?.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
            if (!lines) throw new Error(file + ' fehlt');
            const name = lines.find(line => line.startsWith('Name:'))?.slice(5).trim();
            const position = lines.find(line => line.startsWith('Position:'))?.slice(9).trim();
            if (!name || !position || lines.length !== 2)
                throw new Error(file + ' braucht je eine Zeile mit Name: und Position:');
            if (images.length !== 1) throw new Error(folder + ' braucht genau ein Foto');
            return { name, position, imagePath: images[0] };
        });
}
