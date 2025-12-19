export class Renderer {
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    width: number = 0;
    height: number = 0;

    constructor(container: HTMLElement) {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d')!;
        container.appendChild(this.canvas);

        // Handle resize
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    }

    clear() {
        // Dark background for the abyss
        this.ctx.fillStyle = '#050510';
        this.ctx.fillRect(0, 0, this.width, this.height);
    }

    /**
     * Applies camera transform, executes the draw callback, then restores state.
     * Camera is centered on (cameraX, cameraY).
     */
    withCamera(cameraX: number, cameraY: number, callback: () => void) {
        this.ctx.save();

        const offsetX = this.width / 2 - cameraX;
        const offsetY = this.height / 2 - cameraY;

        this.ctx.translate(offsetX, offsetY);

        callback();

        this.ctx.restore();
    }

    // Helper for drawing
    drawCircle(x: number, y: number, radius: number, color: string) {
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        this.ctx.fillStyle = color;
        this.ctx.fill();
        this.ctx.closePath();
    }
}
