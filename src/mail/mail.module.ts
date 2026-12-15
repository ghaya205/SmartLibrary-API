import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/adapters/handlebars.adapter';
import { join } from 'node:path';
import { MailService } from './mail.service.js';

@Module({
  imports: [
    MailerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (c: ConfigService) => ({
        transport: {
          host: c.get<string>('MAIL_HOST'),
          port: Number(c.get('MAIL_PORT')),
          secure: false,
        },
        defaults: { from: c.get<string>('MAIL_FROM') },
        template: {
          dir: join(import.meta.dirname, 'templates'),
          adapter: new HandlebarsAdapter(),
          options: { strict: true },
        },
      }),
    }),
  ],
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
