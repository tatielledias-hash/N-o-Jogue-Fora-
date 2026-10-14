export class CriarResgateDto {
  id_usuario: number;
  id_item: number;
  id_pedido?: number;        
  fichas_utilizadas: number;
  horario_retirada?: string;  
  local_retirada?: string;    
}