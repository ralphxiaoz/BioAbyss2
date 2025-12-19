import { Entity } from './Entity';
import { Config } from '../Config';
import type { CreatureConfig } from '../Config';
import { Renderer } from '../Renderer';

export type CreatureType = 'spark' | 'worm' | 'dart';

export class Creature extends Entity {
    type: CreatureType;
    config: CreatureConfig;

    // State
    cooldownTimer: number = 0;
    abilityActiveTimer: number = 0;

    // Worm specific
    segments: { x: number, y: number }[] = [];
    segmentSpacing: number = 4;

    // Dart specific
    widthScale: number = 1;
    timeOffset: number = 0;

    points: number = 0;

    constructor(x: number, y: number, type: CreatureType) {
        const config = Config.getCreatureConfig(type);
        let radius = 10;
        let color = '#fff';

        // Manual overrides for prototype visuals
        if (type === 'spark') { color = '#FFD700'; radius = 6; }
        if (type === 'worm') { color = '#32CD32'; radius = 5; }
        if (type === 'dart') { color = '#FF4500'; radius = 10; }

        super(x, y, radius, color);

        this.type = type;
        this.config = config || { // Fallback
            rank: 1,
            pointsToMultiply: 2,
            swarmNumberToEvolve: 10,
            baseSpeed: 5,
            abilityCooldown: 5
        };

        this.timeOffset = Math.random() * 100;

        if (this.type === 'worm') {
            // Init segments
            for (let i = 0; i < 8; i++) {
                this.segments.push({ x, y });
            }
        }
    }

    update(dt: number) {
        this.cooldownTimer -= dt;
        this.abilityActiveTimer -= dt;
        this.timeOffset += dt;

        if (this.type === 'worm') {
            this.updateWorm(dt);
        } else if (this.type === 'dart') {
            this.updateDart();
        }
    }

    private updateWorm(dt: number) {
        // Head is at this.x, this.y (moved by Swarm logic)

        // Update segments to follow logic (Simple drag)
        let targetX = this.x;
        let targetY = this.y;

        for (let i = 0; i < this.segments.length; i++) {
            const seg = this.segments[i];
            const dx = targetX - seg.x;
            const dy = targetY - seg.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist > this.segmentSpacing) {
                const angle = Math.atan2(dy, dx);
                // Target position at spacing distance from leader
                const tx = targetX - Math.cos(angle) * this.segmentSpacing;
                const ty = targetY - Math.sin(angle) * this.segmentSpacing;

                // Smoothly move towards it
                const t = 15 * dt; // stiffness
                seg.x += (tx - seg.x) * t;
                seg.y += (ty - seg.y) * t;
            }

            targetX = seg.x;
            targetY = seg.y;
        }
    }

    private updateDart() {
        // Oscillate width
        this.widthScale = 0.5 + Math.abs(Math.sin(this.timeOffset * 4)) * 0.5;
    }

    activateAbility() {
        if (this.cooldownTimer > 0) return;

        this.cooldownTimer = this.config.abilityCooldown;
        this.abilityActiveTimer = 3; // Standard duration

        console.log(`${this.type} used ability!`);
    }

    draw(renderer: Renderer) {
        if (this.type === 'worm') {
            // Draw segments
            renderer.ctx.fillStyle = this.color;
            this.segments.forEach(seg => {
                renderer.ctx.beginPath();
                renderer.ctx.arc(seg.x, seg.y, this.radius, 0, Math.PI * 2);
                renderer.ctx.fill();
                renderer.ctx.closePath();
            });
            // Draw Head
            renderer.ctx.beginPath();
            renderer.ctx.arc(this.x, this.y, this.radius + 1, 0, Math.PI * 2);
            renderer.ctx.fillStyle = '#fff'; // distinct head
            renderer.ctx.fill();
            renderer.ctx.closePath();

        } else if (this.type === 'dart') {
            renderer.ctx.save();
            renderer.ctx.translate(this.x, this.y);
            // Determine angle from velocity? 
            // We don't track velocity in entity well yet, Swarm moves position directly
            // TODO: Track velocity in Entity for rotation

            // For now, simple rotation or just point right
            renderer.ctx.rotate(this.timeOffset); // Spin for fun? No, that's dizzy.

            renderer.ctx.fillStyle = this.color;
            renderer.ctx.beginPath();
            const w = 10 * this.widthScale;
            renderer.ctx.moveTo(20, 0);
            renderer.ctx.lineTo(-10, w);
            renderer.ctx.lineTo(-10, -w);
            renderer.ctx.fill();
            renderer.ctx.closePath();
            renderer.ctx.restore();
        } else {
            // Spark
            if (this.abilityActiveTimer > 0) {
                // Blink effect (strobe)
                if (Math.floor(this.timeOffset * 20) % 2 === 0) {
                    renderer.ctx.fillStyle = '#fff';
                } else {
                    renderer.ctx.fillStyle = this.color;
                }
                renderer.ctx.beginPath();
                renderer.ctx.arc(this.x, this.y, this.radius * 2, 0, Math.PI * 2); // Big bloom
                renderer.ctx.fill();
            } else {
                super.draw(renderer);
            }
        }
    }
}
