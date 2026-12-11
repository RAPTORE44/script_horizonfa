globalThis.Reseau = {
    nordY: 2500, // null pour désactiver la frontière
    zones: [
        // {nom: 'exemple', x: 200, y: -900, rayon: 100},
    ],
    couvert([x,y]) {
        if (this.nordY !== null && y >= this.nordY) return false;
        return !this.zones.concat(GlobalState.horizonZonesReseau || [])
            .some(z => Math.hypot(x-z.x, y-z.y) <= z.rayon);
    }
};
