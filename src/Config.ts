import jsyaml from 'js-yaml';

export interface CreatureConfig {
    rank: number;
    pointsToMultiply: number;
    swarmNumberToEvolve: number;
    baseSpeed: number;
    abilityCooldown: number;
    startCount?: number;
}

export interface ConfigData {
    universe: {
        width: number;
        height: number;
        foodAmount: number;
        foodRespawnTime: number;
    };
    game: {
        startingRank: number;
        pileDecayTime: number;
    };
    creatures: {
        spark: CreatureConfig;
        worm: CreatureConfig;
        dart: CreatureConfig;
    };
}

export class Config {
    static data: ConfigData;

    static async load(): Promise<void> {
        try {
            const response = await fetch('/config.yaml');
            const text = await response.text();
            this.data = jsyaml.load(text) as ConfigData;
            console.log('Config loaded:', this.data);
        } catch (e) {
            console.error('Failed to load config:', e);
            // Fallback or error handling
        }
    }

    static getCreatureConfig(type: 'spark' | 'worm' | 'dart'): CreatureConfig {
        return this.data.creatures[type];
    }
}
