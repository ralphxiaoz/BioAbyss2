import { Creature } from './Creature';
import { Renderer } from '../Renderer';

export class Swarm {
    members: Creature[] = [];
    x: number = 0;
    y: number = 0;

    constructor(startX: number, startY: number, initialCreatures: Creature[]) {
        this.x = startX;
        this.y = startY;
        this.members = initialCreatures;
    }

    addMember(member: Creature) {
        this.members.push(member);
    }

    update(dt: number, targetX: number, targetY: number) {
        if (this.members.length === 0) return;

        // 1. Move Swarm "Center of Mass" towards target
        // We treat (this.x, this.y) as the "Virtual Leader" position
        const speed = (this.members[0].config?.baseSpeed || 5) * 50; // Scale speed for canvas

        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Stop if close
        if (dist > 5) {
            this.x += (dx / dist) * speed * dt;
            this.y += (dy / dist) * speed * dt;
        }

        // 2. Members follow the virtual leader
        this.members.forEach((member, i) => {
            // Attraction to center
            const mdx = this.x - member.x;
            const mdy = this.y - member.y;

            const springStrength = 3.0;
            member.x += mdx * springStrength * dt;
            member.y += mdy * springStrength * dt;

            // Repulsion from other members (avoid overlapping)
            this.members.forEach((other, j) => {
                if (i === j) return;
                const odx = member.x - other.x;
                const ody = member.y - other.y;
                const odist = Math.sqrt(odx * odx + ody * ody);
                const minSpace = (member.radius + other.radius) * 1.5;

                if (odist < minSpace && odist > 0.1) {
                    const force = (minSpace - odist) * 8.0; // Strong repulsion
                    member.x += (odx / odist) * force * dt;
                    member.y += (ody / odist) * force * dt;
                }
            });

            member.update(dt);
        });
    }

    activateAbility() {
        this.members.forEach(m => m.activateAbility());
    }

    draw(renderer: Renderer) {
        this.members.forEach(m => m.draw(renderer));
    }
}
