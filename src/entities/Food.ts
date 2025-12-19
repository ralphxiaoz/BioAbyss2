import { Entity } from './Entity';

export class Food extends Entity {
    vx: number;
    vy: number;
    driftSpeed: number = 5;

    constructor(x: number, y: number) {
        super(x, y, 2 + Math.random() * 3, '#FFFFFFaa'); // Random size, semi-transparent white

        // Random drift direction
        const angle = Math.random() * Math.PI * 2;
        this.vx = Math.cos(angle) * this.driftSpeed;
        this.vy = Math.sin(angle) * this.driftSpeed;
    }

    update(dt: number) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Wrap or bounce? Or just drift. 
        // Requirement: "Moves slowly within a small radius"
        // To stay within a small radius, we can use a sine wave on position anchored to a center point.
    }
}
