const automator = require('miniprogram-automator');
const logger = require('../utils/logger');

require('dotenv').config();

class MiniProgramDriver {
  constructor() {
    this.miniProgram = null;
    this.isLaunched = false;
    this.connectionHealthy = false;
    
    this.config = {
      cliPath: '/Applications/wechatwebdevtools.app/Contents/MacOS/cli',
      projectPath: '/Users/amberuser/Desktop/uni-app-automation/amber-uni-app/dist/build/mp-weixin',
      port: 57809
      // port: 42792
    };
  }

  async connect() {
    if (this.isLaunched && this.miniProgram) {
      const isHealthy = await this.checkConnectionHealth();
      if (isHealthy) {
        logger.info('Miniprogram already connected and healthy, reusing instance');
        return this.miniProgram;
      } else {
        logger.warn('Existing connection unhealthy, reconnecting...');
        await this.forceClose();
      }
    }

    try {
      logger.info(`Connecting to miniprogram on port ${this.config.port}...`);
      
      this.miniProgram = await automator.connect({
        wsEndpoint: `ws://127.0.0.1:${this.config.port}`
      });
      
      logger.info('Connected to existing miniprogram instance');
      await this.sleep(2000);
      
      const isHealthy = await this.verifyConnectionWithRetry(3);
      if (!isHealthy) {
        throw new Error('Connection verification failed');
      }
      
      this.isLaunched = true;
      this.connectionHealthy = true;
      logger.info('Miniprogram connection verified successfully');
      
      return this.miniProgram;
    } catch (error) {
      logger.error('Failed to connect to miniprogram', { error: error.message });
      throw new Error(`Failed to connect to miniprogram: ${error.message}`);
    }
  }

  async launch() {
    if (this.isLaunched && this.miniProgram) {
      const isHealthy = await this.checkConnectionHealth();
      if (isHealthy) {
        logger.info('Miniprogram already launched and connection healthy, reusing instance');
        return this.miniProgram;
      } else {
        logger.warn('Existing connection unhealthy, relaunching...');
        await this.forceClose();
      }
    }

    // First try to connect to already running DevTools
    try {
      logger.info(`Trying to connect to existing DevTools on port ${this.config.port}...`);
      
      this.miniProgram = await automator.connect({
        wsEndpoint: `ws://127.0.0.1:${this.config.port}`
      });
      
      logger.info('Connected to existing miniprogram instance');
      await this.sleep(2000);
      
      const isHealthy = await this.verifyConnectionWithRetry(3);
      if (isHealthy) {
        this.isLaunched = true;
        this.connectionHealthy = true;
        logger.info('Miniprogram connection verified successfully');
        return this.miniProgram;
      }
    } catch (connectError) {
      logger.info('Could not connect to existing DevTools, will try to launch...');
    }

    // If connect fails, try to launch
    try {
      logger.info('Launching miniprogram...', {
        cliPath: this.config.cliPath,
        projectPath: this.config.projectPath,
        port: this.config.port,
        launchTimeout: 30000,
      });

      this.miniProgram = await automator.launch({
        cliPath: this.config.cliPath,
        projectPath: this.config.projectPath,
        port: this.config.port
      });
      
      logger.info('Waiting for DevTools to initialize...');
      await this.sleep(5000);
      
      const isHealthy = await this.verifyConnectionWithRetry(3);
      if (!isHealthy) {
        throw new Error('Connection verification failed after launch');
      }
      
      this.isLaunched = true;
      this.connectionHealthy = true;
      logger.info('Miniprogram launched and connection verified successfully');
      
      return this.miniProgram;
    } catch (error) {
      logger.error('Failed to launch miniprogram', { error: error.message });
      await this.forceClose();
      throw new Error(`Failed to launch miniprogram: ${error.message}`);
    }
  }

  async checkConnectionHealth() {
    if (!this.miniProgram) return false;
    
    try {
      await this.miniProgram.currentPage();
      return true;
    } catch (error) {
      logger.warn('Connection health check failed', { error: error.message });
      return false;
    }
  }

  async verifyConnectionWithRetry(maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      logger.info(`Connection verification attempt ${attempt}/${maxRetries}`);
      
      const isHealthy = await this.checkConnectionHealth();
      if (isHealthy) {
        logger.info('Connection verified successfully');
        return true;
      }
      
      if (attempt < maxRetries) {
        logger.warn(`Connection check failed, waiting before retry...`);
        await this.sleep(2000);
      }
    }
    
    return false;
  }

  async forceClose() {
    try {
      if (this.miniProgram) {
        await this.miniProgram.close();
      }
    } catch (e) {}
    this.miniProgram = null;
    this.isLaunched = false;
    this.connectionHealthy = false;
  }

  async close() {
    if (!this.miniProgram) {
      logger.warn('No miniprogram instance to close');
      return;
    }

    try {
      logger.info('Closing miniprogram...');
      await this.miniProgram.close();
      this.miniProgram = null;
      this.isLaunched = false;
      this.connectionHealthy = false;
      logger.info('Miniprogram closed successfully');
    } catch (error) {
      logger.error('Failed to close miniprogram', { error: error.message });
      this.miniProgram = null;
      this.isLaunched = false;
      this.connectionHealthy = false;
    }
  }

  async getCurrentPage() {
    if (!this.miniProgram) {
      throw new Error('Miniprogram not launched. Call launch() first.');
    }

    try {
      const page = await this.miniProgram.currentPage();
      return page;
    } catch (error) {
      logger.error('Failed to get current page', { error: error.message });
      
      if (error.message.includes('Connection closed')) {
        logger.warn('Connection lost, attempting to recover...');
        this.connectionHealthy = false;
        
        const recovered = await this.attemptReconnect();
        if (recovered) {
          return await this.miniProgram.currentPage();
        }
      }
      
      throw error;
    }
  }

  async attemptReconnect() {
    logger.info('Attempting to reconnect to miniprogram...');
    
    try {
      await this.forceClose();
      await this.sleep(2000);
      await this.connect();
      logger.info('Reconnection successful');
      return true;
    } catch (error) {
      logger.error('Reconnection failed', { error: error.message });
      return false;
    }
  }

  async navigateBack() {
    if (!this.miniProgram) {
      throw new Error('Miniprogram not launched');
    }

    try {
      await this.miniProgram.navigateBack();
      await this.sleep(1000);
    } catch (error) {
      logger.error('Failed to navigate back', { error: error.message });
      throw error;
    }
  }

  async reLaunch(path) {
    if (!this.miniProgram) {
      throw new Error('Miniprogram not launched');
    }

    try {
      await this.miniProgram.reLaunch(path);
      await this.sleep(2000);
    } catch (error) {
      logger.error('Failed to relaunch', { error: error.message, path });
      
      if (error.message.includes('Connection closed')) {
        logger.warn('Connection lost during reLaunch, attempting to recover...');
        const recovered = await this.attemptReconnect();
        if (recovered) {
          await this.miniProgram.reLaunch(path);
          await this.sleep(2000);
          return;
        }
      }
      
      throw error;
    }
  }

  async getSystemInfo() {
    if (!this.miniProgram) {
      throw new Error('Miniprogram not launched');
    }

    try {
      const systemInfo = await this.miniProgram.systemInfo();
      return systemInfo;
    } catch (error) {
      logger.error('Failed to get system info', { error: error.message });
      throw error;
    }
  }

  getInstance() {
    if (!this.miniProgram) {
      throw new Error('Miniprogram not launched. Call launch() or connect() first.');
    }
    return this.miniProgram;
  }

  isReady() {
    return this.isLaunched && this.miniProgram !== null;
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new MiniProgramDriver();
