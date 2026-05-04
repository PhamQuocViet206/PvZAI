import { CANVAS_WIDTH, CANVAS_HEIGHT } from './constants.js';

export const optionBtn = { x: CANVAS_WIDTH - 60, y: 15, width: 45, height: 45 };
export const speedBtn = { x: CANVAS_WIDTH - 115, y: 15, width: 45, height: 45 };

export const levelButtons = [
    { level: 1, x: CANVAS_WIDTH / 2 - 200, y: 300, width: 100, height: 60 },
    { level: 2, x: CANVAS_WIDTH / 2 - 50, y: 300, width: 100, height: 60 },
    { level: 3, x: CANVAS_WIDTH / 2 + 100, y: 300, width: 100, height: 60 }
];
export const backBtn = { x: CANVAS_WIDTH / 2 - 75, y: 450, width: 150, height: 50 };

export const plantToolbar = {
    x: 80,
    y: 10,
    width: 360,
    height: 55,
    slots: [
        { type: 'Peashooter', cost: 100, x: 160, y: 12, width: 45, height: 50 },
        { type: 'Sunflower', cost: 50, x: 220, y: 12, width: 45, height: 50 },
        { type: 'PotatoMine', cost: 25, x: 280, y: 12, width: 45, height: 50, requiredLevel: 2 }
    ]
};

export const shovelBtn = {
    x: CANVAS_WIDTH - 80,
    y: CANVAS_HEIGHT - 80,
    width: 60,
    height: 60
};

export const pauseMenu = {
    width: 400,
    height: 250,
    x: (CANVAS_WIDTH - 400) / 2,
    y: (CANVAS_HEIGHT - 250) / 2,
    btnResume: { width: 300, height: 50, text: 'Tiếp tục' },
    btnMainMenu: { width: 300, height: 50, text: 'Quay lại màn hình chính' }
};

pauseMenu.btnResume.x = pauseMenu.x + (pauseMenu.width - pauseMenu.btnResume.width) / 2;
pauseMenu.btnResume.y = pauseMenu.y + 70;

pauseMenu.btnMainMenu.x = pauseMenu.x + (pauseMenu.width - pauseMenu.btnMainMenu.width) / 2;
pauseMenu.btnMainMenu.y = pauseMenu.y + 140;
