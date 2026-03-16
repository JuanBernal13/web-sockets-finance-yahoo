import { User } from '../entities/user.entity';
import { IRepository } from '../../../../shared/domain/interfaces';

export interface IUserRepository extends IRepository<User> {
  findByEmail(email: string): Promise<User | null>;
}

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');
