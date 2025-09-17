import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import bcrypt from 'bcrypt'
import PrismaService from "../prisma.service";

@Injectable()
export class SeederService implements OnModuleInit {
    private readonly logger = new Logger()
    constructor(private db: PrismaService, private configService: ConfigService) { }
    async seedAll() {
        await this.seedUsers()
    }
    async seedUsers() {

        const username = this.configService.get('SUPERADMIN_USERNAME')
        const passsword = this.configService.get('SUPERADMIN_PASSWORD')
        const findSuperAdmin = await this.db.prisma.user.findUnique({
            where: { username }
        })
        const hashedPassword = await bcrypt.hash(passsword, 12)
        if (!findSuperAdmin) {
            await this.db.prisma.user.create({
                data: {
                    username: username,
                    password: hashedPassword,
                    email: 'hamidulloh.fs@gmail.com',
                    role: "SUPERADMIN",
                    phone: '998940468001',
                    lastName: 'hamidulloh',
                    firstName: 'muhammadjonov'
                }
            })
        }
    }
    async onModuleInit() {
        try {
            await this.seedAll()
        } catch (error) {
            this.logger.error(error)
            process.exit(1)
        }
    }
}