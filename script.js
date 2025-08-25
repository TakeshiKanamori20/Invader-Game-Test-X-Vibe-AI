
class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.scoreElement = document.getElementById('score');
    this.livesElement = document.getElementById('lives');
    this.startButton = document.getElementById('startButton');
    this.resetButton = document.getElementById('resetButton');
    
    // ゲーム状態
    this.score = 0;
    this.lives = 3;
    this.gameRunning = false;
    this.gameOver = false;
    
    // プレイヤー設定
    this.player = {
      x: this.canvas.width / 2 - 25,
      y: this.canvas.height - 60,
      width: 50,
      height: 40,
      speed: 8,
      color: '#00eeff'
    };
    
    // 弾と敵の配列
    this.bullets = [];
    this.enemies = [];
    this.enemyBullets = [];
    
    // キーボード入力
    this.keys = {};
    
    this.init();
  }
  
  init() {
    this.startButton.addEventListener('click', () => this.startGame());
    this.resetButton.addEventListener('click', () => this.resetGame());
    
    document.addEventListener('keydown', (e) => {
      this.keys[e.key] = true;
      
      // スペースキーで弾を発射
      if (e.key === ' ' && this.gameRunning) {
        this.shoot();
        e.preventDefault();
      }
    });
    
    document.addEventListener('keyup', (e) => {
      this.keys[e.key] = false;
    });
    
    this.createEnemies();
    this.draw();
  }
  
  startGame() {
    if (!this.gameRunning) {
      this.gameRunning = true;
      this.gameOver = false;
      this.gameLoop();
    }
  }
  
  resetGame() {
    this.score = 0;
    this.lives = 3;
    this.gameRunning = false;
    this.gameOver = false;
    this.bullets = [];
    this.enemyBullets = [];
    this.player.x = this.canvas.width / 2 - 25;
    this.updateScore();
    this.createEnemies();
    this.draw();
  }
  
  createEnemies() {
    this.enemies = [];
    const rows = 5;
    const cols = 10;
    const enemyWidth = 40;
    const enemyHeight = 30;
    const padding = 20;
    
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        this.enemies.push({
          x: col * (enemyWidth + padding) + 50,
          y: row * (enemyHeight + padding) + 50,
          width: enemyWidth,
          height: enemyHeight,
          color: '#ff5555',
          alive: true
        });
      }
    }
  }
  
  update() {
    if (!this.gameRunning) return;
    
    // プレイヤー移動
    if (this.keys['ArrowLeft'] && this.player.x > 0) {
      this.player.x -= this.player.speed;
    }
    if (this.keys['ArrowRight'] && this.player.x < this.canvas.width - this.player.width) {
      this.player.x += this.player.speed;
    }
    
    // 弾の移動
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      this.bullets[i].y -= 7;
      
      // 画面外に出たら削除
      if (this.bullets[i].y < 0) {
        this.bullets.splice(i, 1);
        continue;
      }
      
      // 敵との当たり判定
      for (let j = 0; j < this.enemies.length; j++) {
        const enemy = this.enemies[j];
        if (enemy.alive && 
            this.bullets[i].x > enemy.x && 
            this.bullets[i].x < enemy.x + enemy.width &&
            this.bullets[i].y > enemy.y && 
            this.bullets[i].y < enemy.y + enemy.height) {
          
          enemy.alive = false;
          this.bullets.splice(i, 1);
          this.score += 100;
          this.updateScore();
          break;
        }
      }
    }
    
    // 敵の弾の発射（ランダム）
    if (Math.random() < 0.02 && this.enemies.some(e => e.alive)) {
      const aliveEnemies = this.enemies.filter(e => e.alive);
      if (aliveEnemies.length > 0) {
        const shooter = aliveEnemies[Math.floor(Math.random() * aliveEnemies.length)];
        this.enemyBullets.push({
          x: shooter.x + shooter.width / 2,
          y: shooter.y + shooter.height,
          width: 5,
          height: 15,
          color: '#ff0000'
        });
      }
    }
    
    // 敵の弾の移動
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      this.enemyBullets[i].y += 5;
      
      // 画面外に出たら削除
      if (this.enemyBullets[i].y > this.canvas.height) {
        this.enemyBullets.splice(i, 1);
        continue;
      }
      
      // プレイヤーとの当たり判定
      if (this.enemyBullets[i].x > this.player.x && 
          this.enemyBullets[i].x < this.player.x + this.player.width &&
          this.enemyBullets[i].y > this.player.y && 
          this.enemyBullets[i].y < this.player.y + this.player.height) {
        
        this.enemyBullets.splice(i, 1);
        this.lives--;
        this.updateScore();
        
        if (this.lives <= 0) {
          this.gameOver = true;
          this.gameRunning = false;
        }
      }
    }
    
    // 敵の移動（簡単なバージョン）
    // 本格的なゲームでは敵の移動パターンを追加
    
    // ゲームクリア判定
    if (this.enemies.every(e => !e.alive)) {
      this.gameRunning = false;
      this.gameOver = true;
    }
  }
  
  shoot() {
    this.bullets.push({
      x: this.player.x + this.player.width / 2 - 2.5,
      y: this.player.y,
      width: 5,
      height: 15,
      color: '#ffffff'
    });
  }
  
  draw() {
    // キャンバスのクリア
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // プレイヤーの描画
    this.ctx.fillStyle = this.player.color;
    this.ctx.fillRect(this.player.x, this.player.y, this.player.width, this.player.height);
    
    // 弾の描画
    this.bullets.forEach(bullet => {
      this.ctx.fillStyle = bullet.color;
      this.ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });
    
    // 敵の弾の描画
    this.enemyBullets.forEach(bullet => {
      this.ctx.fillStyle = bullet.color;
      this.ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });
    
    // 敵の描画
    this.enemies.forEach(enemy => {
      if (enemy.alive) {
        this.ctx.fillStyle = enemy.color;
        this.ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
      }
    });
    
    // ゲームオーバー表示
    if (this.gameOver) {
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      this.ctx.fillStyle = '#fff';
      this.ctx.font = '48px Arial';
      this.ctx.textAlign = 'center';
      
      if (this.lives <= 0) {
        this.ctx.fillText('ゲームオーバー', this.canvas.width/2, this.canvas.height/2);
      } else {
        this.ctx.fillText('クリア!', this.canvas.width/2, this.canvas.height/2);
      }
      
      this.ctx.font = '24px Arial';
      this.ctx.fillText(`スコア: ${this.score}`, this.canvas.width/2, this.canvas.height/2 + 50);
    } else if (!this.gameRunning && this.enemies.some(e => e.alive)) {
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      
      this.ctx.fillStyle = '#fff';
      this.ctx.font = '36px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('ゲーム開始ボタンを押してください', this.canvas.width/2, this.canvas.height/2);
    }
  }
  
  gameLoop() {
    if (this.gameRunning || this.gameOver) {
      this.update();
      this.draw();
      requestAnimationFrame(() => this.gameLoop());
    }
  }
  
  updateScore() {
    this.scoreElement.textContent = this.score;
    this.livesElement.textContent = this.lives;
  }
}

// ゲームの初期化
window.addEventListener('DOMContentLoaded', () => {
  new Game();
});