globalThis.Blackout = {
    automatique: true,
    attente: [30, 60], // minutes réelles entre deux pannes
    duree: [3, 8],     // minutes réelles par panne automatique
    zones: {
        paleto: { nom: 'Paleto Bay', x: -145, y: 6350, rayon: 850 },
        sandy: { nom: 'Sandy Shores', x: 1830, y: 3700, rayon: 900 },
        grapeseed: { nom: 'Grapeseed', x: 2440, y: 4970, rayon: 700 }
    }
};
