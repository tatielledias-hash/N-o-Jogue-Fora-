import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('reserva') 
export class ReservaEntity {
  @PrimaryGeneratedColumn()
  id_reserva: number;

  @CreateDateColumn({ type: 'datetime' })
  data_reserva: Date;

  @Column({ type: 'varchar', length: 30, nullable: true })
  status: string;

  @Column({ type: 'integer', nullable: true })
  fichas_utilizadas: number;

  @Column({ type: 'datetime', nullable: true })
  horario_retirada: Date;

  @Column({ type: 'varchar', length: 255, nullable: true })
  local_retirada: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  qr_code: string;

  @Column({ type: 'integer' })
  id_usuario: number;

  @Column({ type: 'integer' })
  id_item: number;

  @Column({ type: 'integer', nullable: true })
  id_pedido: number;
}