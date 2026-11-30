import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Pedido } from '../../services/pedidos.service';

@Component({
  selector: 'app-pedido-modals',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pedido-modals.component.html'
})
export class PedidoModalsComponent {
  @Input() mostrarNuevo = false;
  @Input() mostrarEditar = false;
  @Input() cargando = false;
  @Input() nuevoPedido: Pedido = {
    producto: '',
    cantidad: 1,
    stock: 10,
    imageUrl: '',
    estado: 'PENDIENTE'
  };
  @Input() pedidoSeleccionado: Pedido | null = null;

  @Output() cerrarNuevo = new EventEmitter<void>();
  @Output() guardarNuevo = new EventEmitter<void>();
  @Output() cerrarEditar = new EventEmitter<void>();
  @Output() guardarEditar = new EventEmitter<void>();
}
