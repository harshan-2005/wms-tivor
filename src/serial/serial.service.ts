import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';

/**
 * RS-232 Serial Port Service
 * WMS-SC-001: Reads weight from weighbridge over RS-232
 * WMS-SC-005: Get Weight action reads current weight
 *
 * Note: Output format pending P-03. The parser below is a placeholder.
 * Replace parseWeightFromBuffer() once real scale sample is captured.
 */
@Injectable()
export class SerialService implements OnModuleDestroy {
  private readonly logger = new Logger(SerialService.name);
  private ports: Map<string, any> = new Map(); // bridgeName -> SerialPort instance
  private lastWeight: Map<string, number | null> = new Map();

  /**
   * Open RS-232 connection for a bridge.
   * Called when machine settings are saved with a valid COM port.
   */
  async openPort(bridgeName: string, comPort: string, baudRate: number): Promise<void> {
    try {
      const { SerialPort } = await import('serialport');
      const { ReadlineParser } = await import('@serialport/parser-readline');

      const port = new SerialPort({ path: comPort, baudRate, autoOpen: false });
      const parser = port.pipe(new ReadlineParser({ delimiter: '\r\n' }));

      parser.on('data', (line: string) => {
        const weight = this.parseWeightFromBuffer(line);
        if (weight !== null) {
          this.lastWeight.set(bridgeName, weight);
          this.logger.debug(`[${bridgeName}] Weight: ${weight} kg`);
        }
      });

      port.open((err) => {
        if (err) this.logger.error(`Failed to open ${comPort}: ${err.message}`);
        else this.logger.log(`[${bridgeName}] Connected on ${comPort} at ${baudRate} baud`);
      });

      this.ports.set(bridgeName, port);
    } catch (error) {
      this.logger.error('serialport package not available:', error);
    }
  }

  /**
   * WMS-SC-005: Get Weight — reads latest stable weight from the bridge.
   * Returns null if no weight has been received yet.
   */
  getWeight(bridgeName: string): { weight: number | null; bridgeName: string; timestamp: string } {
    return {
      bridgeName,
      weight: this.lastWeight.get(bridgeName) ?? null,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Parse weight from the RS-232 data string.
   * FORMAT PENDING P-03 — replace with real format once scale sample is received.
   *
   * Common formats:
   *   "+00250.5 KG"   → 250.5
   *   "ST,GS,+000250kg" → 250
   *   "0000250"        → 250
   */
  private parseWeightFromBuffer(line: string): number | null {
    // Placeholder: extract first numeric value with optional decimal
    const match = line.match(/[+-]?\d+\.?\d*/);
    if (match) {
      const value = parseFloat(match[0]);
      return isNaN(value) ? null : Math.abs(value);
    }
    return null;
  }

  async onModuleDestroy() {
    for (const [name, port] of this.ports.entries()) {
      if (port.isOpen) {
        port.close();
        this.logger.log(`[${name}] Port closed`);
      }
    }
  }
}
