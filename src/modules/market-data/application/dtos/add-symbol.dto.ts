import { IsString, IsNotEmpty } from 'class-validator';

export class AddSymbolDto {
  @IsString()
  @IsNotEmpty()
  symbol: string;
}
