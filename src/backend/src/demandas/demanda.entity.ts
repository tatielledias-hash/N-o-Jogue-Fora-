import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('demandas')
export class Demanda {
  @PrimaryColumn()
  id!: string;

  @Column()
  titulo!: string;

  @Column({ default: 'Geral' })
  categoria!: string;

  @Column()
  descricao!: string;

  @Column({ default: 'Próximo' })
  localizacao!: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  cep!: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude!: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude!: number | null;

  @Column({ type: 'float', default: 5 })
  raio_km!: number;

  @Column({ default: 'Média' })
  urgencia!: string;

  @Column({ default: 'Usuário Atual' })
  usuario!: string;

  @Column({ type: 'integer', nullable: true })
  id_usuario!: number | null;
}