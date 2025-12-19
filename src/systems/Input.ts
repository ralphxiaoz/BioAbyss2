export class Input {
    x: number = 0;
    y: number = 0;
    worldX: number = 0;
    worldY: number = 0;
    isDown: boolean = false;

    constructor() {
        window.addEventListener('mousemove', (e) => this.onMouseMove(e));
        window.addEventListener('mousedown', () => this.isDown = true);
        window.addEventListener('mouseup', () => this.isDown = false);

        // Initial center
        this.x = window.innerWidth / 2;
        this.y = window.innerHeight / 2;
    }

    private onMouseMove(e: MouseEvent) {
        this.x = e.clientX;
        this.y = e.clientY;
    }

    // Update world coordinates based on camera position
    updateWorld(cameraX: number, cameraY: number, canvasWidth: number, canvasHeight: number) {
        // Canvas center is (width/2, height/2) which corresponds to (cameraX, cameraY) in world
        // So:
        // screenX = worldX - cameraX + width/2
        // worldX = screenX + cameraX - width/2
        this.worldX = this.x + cameraX - canvasWidth / 2;
        this.worldY = this.y + cameraY - canvasHeight / 2;
    }
}
