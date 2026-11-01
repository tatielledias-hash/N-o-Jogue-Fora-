import {
   Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Index,
  ManyToOne,
  JoinColumn

} from 'typeorm';
import { UsuarioEntity } from '../usuarios/usuario.entity';
import { CategoriaEntity } from './categoria.entity';
import { LocalizacaoEntity } from './localizacao.entity';


 export enum StatusItem {
  DISPONIVEL = 'DISPONIVEL',
  RESERVADO = 'RESERVADO',
  DOADO = 'DOADO',
  CANCELADO = 'CANCELADO',
}
export enum TipoItem {
  ALIMENTO = 'ALIMENTO',
  OBJETO = 'OBJETO',
}
@Entity('item')
export class ItemEntity {
  @PrimaryGeneratedColumn()
  id_item!: number;

  @Column({ type: 'varchar', length: 150 })
  titulo!: string;

 @Column({ type: 'text', nullable: true })
  descricao!: string | null;

  @Index()
  @Column({ type: 'varchar', length: 30 })
  tipo_item!: TipoItem;

@Column({ type: 'varchar', length: 50, nullable: true })
  estado_conservacao!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  condicao!: string | null;

  @Index()
  @Column({ type: 'varchar', length: 30, default: StatusItem.DISPONIVEL })
  status!: StatusItem;

  @CreateDateColumn({ type: 'datetime' })
  data_disponibilizacao!: Date;

  @UpdateDateColumn({ type: 'datetime' })
  data_atualizacao!: Date;

  @DeleteDateColumn({ type: 'datetime', nullable: true })
  data_exclusao!: Date | null;

  @Column({ type: 'datetime', nullable: true })
  data_validade!: Date | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  foto!: string | null;

  @ManyToOne(() => UsuarioEntity, { nullable: false })
  @JoinColumn({ name: 'id_usuario' })
  usuario!: UsuarioEntity;
 
  @Index()
  @Column({ type: 'integer' })
  id_usuario!: number;

  @Index()
  @Column({ type: 'integer' })
id_categoria!: number;

 @Index()
  @Column({ type: 'integer' })
id_localizacao!: number;

  @ManyToOne(() => CategoriaEntity, { nullable: false })
  @JoinColumn({ name: 'id_categoria' })
  categoria!: CategoriaEntity;

  @ManyToOne(() => LocalizacaoEntity, { nullable: false })
  @JoinColumn({ name: 'id_localizacao' })
  localizacao!: LocalizacaoEntity;
}