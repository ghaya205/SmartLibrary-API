import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  constructor(private mailer: MailerService) {}

  welcome(email: string) {
    return this.mailer.sendMail({
      to: email,
      subject: 'Bienvenue',
      template: 'welcome',
      context: { name: email },
    });
  }

  reset(email: string, token: string) {
    return this.mailer.sendMail({
      to: email,
      subject: 'Reinitialisation',
      text: `Token de reinitialisation (15 minutes) : ${token}`,
    });
  }
}
