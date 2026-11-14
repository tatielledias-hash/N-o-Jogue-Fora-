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

  @Column({ default: 'Média' })
  urgencia!: string;

  @Column({ default: 'Usuário Atual' })
  usuario!: string;
}