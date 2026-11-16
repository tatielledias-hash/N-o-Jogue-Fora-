import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';

import { UsuarioEntity } from '../usuarios/usuario.entity';

@Entity('localizacao')
export class LocalizacaoEntity {
  @PrimaryGeneratedColumn()
  id_localizacao!: number;

  @Column({ type: 'varchar', length: 255 })
  endereco!: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  cep!: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  bairro!: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  cidade!: string | null;

  @Column({ type: 'varchar', length: 2, nullable: true })
  estado!: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude!: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude!: number | null;

  @ManyToOne(() => UsuarioEntity, { nullable: false })
  @JoinColumn({ name: 'id_usuario' })
  usuario!: UsuarioEntity;

  @Index()
  @Column({ type: 'integer' })
  id_usuario!: number;
}