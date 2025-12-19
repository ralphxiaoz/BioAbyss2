import { Renderer } from './Renderer';
import { Input } from './systems/Input';
import { Config } from './Config';
import { Swarm } from './entities/Swarm';
import { Creature } from './entities/Creature';
import { Food } from './entities/Food';

export class Game {
    renderer: Renderer;
    input: Input;

    lastTime: number = 0;

    // Camera position
    cameraX: number = 0;
    cameraY: number = 0;

    player: Swarm;
    food: Food[] = [];

    mode: 'play' | 'observe' = 'play'; // Default to play for now

    constructor(container: HTMLElement) {
        this.renderer = new Renderer(container);
        this.input = new Input();

        // Check URL params for mode? Or UI will set it later.
        // For testing, default is play.

        // Default start pos
        const startX = Config.data?.universe?.width ? Config.data.universe.width / 2 : 2000;
        const startY = Config.data?.universe?.height ? Config.data.universe.height / 2 : 2000;

        this.cameraX = startX;
        this.cameraY = startY;

        // Init player swarm (1 spark)
        this.player = new Swarm(startX, startY, [
            new Creature(startX, startY, 'spark')
        ]);

        // Bind click for ability
        window.addEventListener('mousedown', () => {
            if (this.mode === 'play') {
                this.player.activateAbility();
            }
        });
    }

    start() {
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
    }

    private loop(timestamp: number) {
        const dt = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;

        this.update(dt);
        this.draw();

        requestAnimationFrame((t) => this.loop(t));
    }

    private update(dt: number) {
        // 1. Update Input World Position
        this.input.updateWorld(this.cameraX, this.cameraY, this.renderer.width, this.renderer.height);

        // 2. Determine Target
        let targetX = this.input.worldX;
        let targetY = this.input.worldY;

        if (this.mode === 'observe') {
            // AI Logic: Find nearest food
            let nearestDist = Infinity;
            let nearest: Food | null = null;

            this.food.forEach(f => {
                const dx = f.x - this.player.x;
                const dy = f.y - this.player.y;
                const d = dx * dx + dy * dy;
                if (d < nearestDist) {
                    nearestDist = d;
                    nearest = f;
                }
            });

            if (nearest) {
                targetX = (nearest as Food).x;
                targetY = (nearest as Food).y;
            } else {
                // Wander?
                targetX = this.player.x + Math.sin(performance.now() * 0.001) * 100;
                targetY = this.player.y + Math.cos(performance.now() * 0.001) * 100;
            }
        }

        // 3. Update Player Swarm
        this.player.update(dt, targetX, targetY);

        // 4. Smooth Camera Follow
        const camSpeed = 5.0;
        this.cameraX += (this.player.x - this.cameraX) * camSpeed * dt;
        this.cameraY += (this.player.y - this.cameraY) * camSpeed * dt;

        // 5. Update Food
        this.food.forEach(f => f.update(dt));

        // 6. Spawn Food
        this.checkFoodSpawn();

        // 7. Collision & Evolution
        this.handleCollisions();

        // Bounds Check (clamp camera or player?)
        // Player can move anywhere, but world has bounds.
    }

    private handleCollisions() {
        // Player eats Food
        // Naive O(N*M) check, fine for N<200
        for (let i = this.food.length - 1; i >= 0; i--) {
            const f = this.food[i];

            for (const member of this.player.members) {
                const dx = member.x - f.x;
                const dy = member.y - f.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                // Hitbox check (head radius)
                if (dist < member.radius + f.radius) {
                    this.consumeFood(member);
                    this.food.splice(i, 1);
                    break;
                }
            }
        }
    }

    private consumeFood(eater: Creature) {
        eater.points += 1; // "Each food represent 1 point"

        const config = eater.config;
        // Multiply?
        if (eater.points >= config.pointsToMultiply) {
            eater.points = 0; // Reset or keep? "Once creature gained enough points, it can multiply"
            // Usually implies spending points.

            // Spawn new member
            // Position nearby
            const newC = new Creature(eater.x + 10, eater.y + 10, eater.type);
            // Highlight effect?
            this.player.addMember(newC);

            console.log('Multiplied! Swarm size:', this.player.members.length);

            // Evolve Check (Swarm level)
            if (this.player.members.length >= config.swarmNumberToEvolve) {
                this.evolveSwarm(eater.type);
            }
        }
    }

    private evolveSwarm(currentType: string) {
        let nextType: 'worm' | 'dart' | null = null;
        if (currentType === 'spark') nextType = 'worm';
        else if (currentType === 'worm') nextType = 'dart';

        if (nextType) {
            console.log(`Evolving to ${nextType}!`);
            // "the lower-ranked creature will evolve into 1 higher-ranked creature"
            // Wait, "Swarm number to evolve: 10". "In evolution, the lower-ranked creature will evolve into 1 higher-ranked creature."
            // Does this mean the 10 sparks merge into 1 worm?
            // Or each spark becomes a worm?
            // "In evolution, the lower-ranked creature will evolve into 1 higher-ranked creature." (Singular).
            // "If one member of the swarm is devoured... swarm will need to grow... to evolve"

            // Interpretation: The whole swarm merges into a SINGLE higher rank creature?
            // Then that single creature multiplies again?
            // "There are 3 creatures... They rank from low to high... Once creature gained enough... multiply... becomes a swarm, or evolve into next rank."

            // YES. Cycle:
            // 1 Spark -> eats -> 2 Sparks -> ... -> 10 Sparks.
            // 10 Sparks -> Evolve -> 1 Worm.
            // 1 Worm -> eats -> ... -> 5 Worms.
            // 5 Worms -> Evolve -> 1 Dart.

            // Implementing Merge Logic:
            // 1. Remove all members.
            // 2. Add 1 new member of next type.

            const pos = this.player.members[0]; // Use leader pos
            this.player.members = [new Creature(pos.x, pos.y, nextType)];
        }
    }

    private checkFoodSpawn() {
        const maxFood = Config.data?.universe?.foodAmount || 200;
        const width = Config.data?.universe?.width || 4000;
        const height = Config.data?.universe?.height || 4000;

        if (this.food.length < maxFood) {
            // Spawn random food
            const x = Math.random() * width;
            const y = Math.random() * height;
            this.food.push(new Food(x, y));
        }
    }

    private draw() {
        this.renderer.clear();

        this.renderer.withCamera(this.cameraX, this.cameraY, () => {
            // Draw Bounds
            if (Config.data) {
                this.renderer.ctx.strokeStyle = '#222';
                this.renderer.ctx.lineWidth = 10;
                this.renderer.ctx.strokeRect(0, 0, Config.data.universe.width, Config.data.universe.height);

                // Grid lines?
            }

            // Draw Food
            this.food.forEach(f => f.draw(this.renderer));

            // Draw Player
            this.player.draw(this.renderer);

            // Debug: Draw cursor target
            this.renderer.drawCircle(this.input.worldX, this.input.worldY, 4, '#ffffff55');
        });

        // HTML HUD Update
        const hudSwarm = document.getElementById('swarm-count');
        if (hudSwarm) {
            hudSwarm.innerText = this.player.members.length.toString();
        }
    }
}

