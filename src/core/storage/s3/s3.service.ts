import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { HttpException, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { v4 as generateUuid } from 'uuid';

@Injectable()
export class S3Service {
    private readonly s3Client: S3Client;
    private readonly bucketName: string;
    constructor(private configService: ConfigService) {
        this.s3Client = new S3Client({
            region: this.configService.get<string>('AWS_REGION'),
            credentials: {
                accessKeyId: this.configService.get<string>('AWS_SECRET_ACCESS_KEY_ID') as string,
                secretAccessKey: this.configService.get<string>('AWS_ACCESS_KEY') as string
            }
        });
        this.bucketName = this.configService.get<string>('AWS_BUCKET_NAME') as string
    }

    async uploadFile(file: Express.Multer.File, prefix: string) {
        try {
            const filename = `${prefix}/${generateUuid}`
            const command = new PutObjectCommand({
                Bucket: this.bucketName,
                Body: file.buffer,
                Key: filename,
                ContentType: file.mimetype
            })

            const respone = await this.s3Client.send(command)

            if (respone.$metadata.httpStatusCode !== 200) {
                throw new HttpException('yuklashda xatolik', 500)
            }
            const getUrlCommand = new GetObjectCommand({
                Bucket: this.bucketName,
                Key: filename,
                ResponseContentDisposition: 'attachment'
            })

            const url = await getSignedUrl(this.s3Client, getUrlCommand, {
                expiresIn: 3600,
            })

            return {
                fileKey: filename,
                url
            }
        } catch (error) {
            throw new HttpException(error, error.$metadata?.httpStatusCode || 500);
        }
    }
}