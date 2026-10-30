
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('avaliacao')
export class AvaliacaoEntity {
  @PrimaryGeneratedColumn()
  id_avaliacao!: number;

  @Column({ type: 'integer' })
  nota!: number;

  @Column({ type: 'text', nullable: true })
  comentario!: string | null;

  @CreateDateColumn({ type: 'datetime' })
  data_avaliacao!: Date;

  @Column({ type: 'integer' })
  id_usuario_avaliador!: number;

  @Column({ type: 'integer' })
  id_usuario_avaliado!: number;

  @Column({ type: 'integer' })
  id_reserva!: number;
}
