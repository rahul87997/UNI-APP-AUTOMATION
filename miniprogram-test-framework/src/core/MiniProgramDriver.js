const automator = require('miniprogram-automator');
const logger = require('../utils/logger');
const config = require('../../config/default.config');

// Load environment variables
require('dotenv').config();

/**
 * Wrapper class for miniprogram-automator
 * Provides singleton instance and enhanced functionality
 */
class MiniProgramDriver {
  constructor() {
    this.miniProgram = null;
    this.isLaunched = false;
    this.connectionHealthy = false;
    
    // Configuration from environment
    this.config = {
      cliPath: process.env.WECHAT_CLI_PATH || '/Applications/wechatwebdevtools.app/Contents/MacOS/cli',
      projectPath: process.env.MP_PROJECT_PATH || '/Users/amberuser/Desktop/uni-app-automation/amber-uni-app/dist/build/mp-weixin',
      port: parseInt(process.env.MP_PORT) || 22645
    };
  }

  /**
   * Launch the miniprogram
   * @returns {Promise<Object>} miniProgram instance
   */
  async launch() {
    if (this.isLaunched && this.miniProgram) {
      // Verify existing connection is still healthy
      const isHealthy = await this.checkConnectionHealth();
      if (isHealthy) {
        logger.info('Miniprogram already launched and connection healthy, reusing instance');
        return this.miniProgram;
      } else {
        logger.warn('Existing connection unhealthy, relaunching...');
        await this.forceClose();
      }
    }

    try {
      logger.info('Launching miniprogram...', {
        cliPath: this.config.cliPath,
        projectPath: this.config.projectPath,
        port: this.config.port
      });

      this.miniProgram = await automator.launch({
        cliPath: this.config.cliPath,
        projectPath: this.config.projectPath,
        port: this.config.port
      });
      
      // Wait for DevTools to fully initialize
      logger.info('Waiting for DevTools to initialize...');
      await this.sleep(5000);
      
      // Verify connection is healthy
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

  /**
   * Check if connection is healthy by making a simple API call
   * @returns {Promise<boolean>}
   */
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

  /**
   * Verify connection with retry logic
   * @param {number} maxRetries - Maximum number of retries
   * @returns {Promise<boolean>}
   */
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

  /**
   * Force close without error handling
   */
  async forceClose() {
    try {
      if (this.miniProgram) {
        await this.miniProgram.close();
      }
    } catch (e) {
      // Ignore errors during force close
    }
    this.miniProgram = null;
    this.isLaunched = false;
    this.connectionHealthy = false;
  }

  /**
   * Close the miniprogram
   */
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
      // Force cleanup even on error
      this.miniProgram = null;
      this.isLaunched = false;
      this.connectionHealthy = false;
    }
  }

  /**
   * Get current page with connection recovery
   * @returns {Promise<Object>} Current page instance
   */
  async getCurrentPage() {
    if (!this.miniProgram) {
      throw new Error('Miniprogram not launched. Call launch() first.');
    }

    try {
      const page = await this.miniProgram.currentPage();
      logger.debug('Got current page', { path: page.path });
      return page;
    } catch (error) {
      logger.error('Failed to get current page', { error: error.message });
      
      // Check if it's a connection error
      if (error.message.includes('Connection closed')) {
        logger.warn('Connection lost, attempting to recover...');
        this.connectionHealthy = false;
        
        // Try to reconnect
        const recovered = await this.attemptReconnect();
        if (recovered) {
          // Retry the operation
          return await this.miniProgram.currentPage();
        }
      }
      
      throw error;
    }
  }

  /**
   * Attempt to reconnect to the miniprogram
   * @returns {Promise<boolean>}
   */
  async attemptReconnect() {
    logger.info('Attempting to reconnect to miniprogram...');
    
    try {
      // Close existing connection
      await this.forceClose();
      
      // Wait a bit before reconnecting
      await this.sleep(2000);
      
      // Relaunch
      await this.launch();
      
      logger.info('Reconnection successful');
      return true;
    } catch (error) {
      logger.error('Reconnection failed', { error: error.message });
      return false;
    }
  }

  /**
   * Navigate back
   */
  async navigateBack() {
    if (!this.miniProgram) {
      throw new Error('Miniprogram not launched');
    }

    try {
      logger.info('Navigating back');
      await this.miniProgram.navigateBack();
      await this.sleep(1000); // Wait for navigation
    } catch (error) {
      logger.error('Failed to navigate back', { error: error.message });
      throw error;
    }
  }

  /**
   * Relaunch to specific page
   * @param {string} path - Page path
   */
  async reLaunch(path) {
    if (!this.miniProgram) {
      throw new Error('Miniprogram not launched');
    }

    try {
      logger.info('Relaunching to page', { path });
      await this.miniProgram.reLaunch(path);
      await this.sleep(2000); // Wait for page load
    } catch (error) {
      logger.error('Failed to relaunch', { error: error.message, path });
      
      // Check if it's a connection error
      if (error.message.includes('Connection closed')) {
        logger.warn('Connection lost during reLaunch, attempting to recover...');
        const recovered = await this.attemptReconnect();
        if (recovered) {
          // Retry the operation
          await this.miniProgram.reLaunch(path);
          await this.sleep(2000);
          return;
        }
      }
      
      throw error;
    }
  }

  /**
   * Get system info
   * @returns {Promise<Object>} System information
   */
  async getSystemInfo() {
    if (!this.miniProgram) {
      throw new Error('Miniprogram not launched');
    }

    try {
      const systemInfo = await this.miniProgram.systemInfo();
      logger.debug('Got system info', systemInfo);
      return systemInfo;
    } catch (error) {
      logger.error('Failed to get system info', { error: error.message });
      throw error;
    }
  }

  /**
   * Get miniprogram instance
   * @returns {Object} miniProgram instance
   */
  getInstance() {
    if (!this.miniProgram) {
      throw new Error('Miniprogram not launched. Call launch() first.');
    }
    return this.miniProgram;
  }

  /**
   * Check if miniprogram is launched
   * @returns {boolean}
   */
  isReady() {
    return this.isLaunched && this.miniProgram !== null;
  }

  /**
   * Sleep utility
   * @param {number} ms - Milliseconds to sleep
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Export singleton instance
module.exports = new MiniProgramDriver();
