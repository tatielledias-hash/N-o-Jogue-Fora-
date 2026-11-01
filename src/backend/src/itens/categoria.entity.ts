import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
} from 'typeorm';

@Entity('categoria')
export class CategoriaEntity {
  @PrimaryGeneratedColumn()
  id_categoria!: number;

 @Column({ type: 'varchar', length: 80, unique: true })
  nome!: string;

@Column({ type: 'varchar', length: 255, nullable: true })
descricao!: string | null;
}