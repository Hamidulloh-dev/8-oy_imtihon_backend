import { Injectable } from '@nestjs/common';
import Redis from 'ioredis';
@Injectable()
export default class RedisService {
  public redis: Redis;
  private duration: number = 60;
  constructor() {
    this.redis = new Redis({
      port: +(process.env.REDIS_CODE_PORT as string),
      host: process.env.REDIS_CODE_HOST as string,
    });
    this.redis.on('connect', () => {
      console.log('Redis connected');
    });
    this.redis.on('error', (err: Error) => {
      console.log('Redis connecting error', err.message);
      this.redis.quit();
      process.exit(1);
    });
  }
  async setOtp(phone_number: string, otp: string): Promise<string> {
    const key = `user:${phone_number}`;
    const result = await this.redis.setex(key, this.duration, otp);
    return result;
  }
  async getOtp(key: string) {
    const otp = await this.redis.get(key);
    return otp;
  }
  async getTTLKey(key: string) {
    const ttl = await this.redis.ttl(key);
    return ttl;
  }
  async delKey(key: string) {
    await this.redis.del(key);
  }

  async setSessionTokenUser(phone_number: string, token: string) {
    await this.redis.setex(`session_token:${phone_number}`, 300, token);
  }

  async getKey(key: string) {
    console.log(key);
    
    return await this.redis.get(key);
  }
}
