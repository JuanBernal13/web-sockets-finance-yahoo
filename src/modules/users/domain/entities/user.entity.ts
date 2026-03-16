import { UserStatus } from '../../../../shared/domain/enums';

export class User {
  id: string;
  email: string;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
}
