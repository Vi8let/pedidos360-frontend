import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  BindingRequest,
  CrearTopicoRequest,
  StreamingAdminService
} from '../../services/streaming-admin.service';

export interface AlertaEvento {
  mensaje: string;
  tipo: 'success' | 'danger' | 'info';
}

@Component({
  selector: 'app-streaming-admin-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './streaming-admin-modal.component.html'
})
export class StreamingAdminModalComponent implements OnChanges {
  private streamingAdminService = inject(StreamingAdminService);

  @Input() visible = false;
  @Output() cerrar = new EventEmitter<void>();
  @Output() alerta = new EventEmitter<AlertaEvento>();

  cargando = false;
  topicosKafka: string[] = [];
  consumerGroups: Array<{ groupId: string; isSimpleConsumerGroup: boolean; state: string }> = [];

  nuevoTopico: CrearTopicoRequest = {
    nombre: '',
    particiones: 3,
    replicas: 1
  };

  configTopico = {
    nombre: '',
    clave: 'retention.ms',
    valor: '604800000'
  };

  nuevoBinding: BindingRequest = {
    destination: '',
    destinationType: 'QUEUE',
    exchange: 'pedidos.exchange.v1',
    routingKey: ''
  };

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visible'] && this.visible) {
      this.cargarInfoStreaming();
    }
  }

  cargarInfoStreaming(): void {
    this.cargando = true;
    this.streamingAdminService.listarTopicosKafka().subscribe({
      next: (res) => {
        this.topicosKafka = res.topicos || [];
        this.cargando = false;
      },
      error: (err) => {
        console.warn('[Streaming Admin] Error listando tópicos Kafka:', err);
        this.cargando = false;
      }
    });

    this.streamingAdminService.listarConsumerGroupsKafka().subscribe({
      next: (res) => {
        this.consumerGroups = res.consumerGroups || [];
      },
      error: (err) => {
        console.warn('[Streaming Admin] Error listando consumer groups:', err);
      }
    });
  }

  guardarNuevoTopicoKafka(): void {
    if (!this.nuevoTopico.nombre || this.nuevoTopico.particiones < 1) {
      this.alerta.emit({
        mensaje: 'Ingresa un nombre válido y al menos 1 partición para el tópico Kafka.',
        tipo: 'danger'
      });
      return;
    }

    this.cargando = true;
    this.streamingAdminService.crearTopicoKafka(this.nuevoTopico).subscribe({
      next: () => {
        this.cargando = false;
        this.alerta.emit({
          mensaje: `Tópico '${this.nuevoTopico.nombre}' creado exitosamente en Apache Kafka.`,
          tipo: 'success'
        });
        this.nuevoTopico.nombre = '';
        this.cargarInfoStreaming();
      },
      error: (err) => {
        this.cargando = false;
        this.alerta.emit({
          mensaje: `Error al crear tópico Kafka: ${err.error?.mensaje || err.message}`,
          tipo: 'danger'
        });
      }
    });
  }

  actualizarConfigTopicoKafka(): void {
    if (!this.configTopico.nombre || !this.configTopico.clave || !this.configTopico.valor) {
      this.alerta.emit({
        mensaje: 'Completa tópico, clave y valor para actualizar la configuración en Kafka.',
        tipo: 'danger'
      });
      return;
    }

    this.cargando = true;
    this.streamingAdminService
      .modificarConfigTopicoKafka(this.configTopico.nombre, {
        [this.configTopico.clave]: this.configTopico.valor
      })
      .subscribe({
        next: () => {
          this.cargando = false;
          this.alerta.emit({
            mensaje: `Configuración ${this.configTopico.clave}=${this.configTopico.valor} aplicada al tópico '${this.configTopico.nombre}'.`,
            tipo: 'success'
          });
        },
        error: (err) => {
          this.cargando = false;
          this.alerta.emit({
            mensaje: `Error al actualizar configuración: ${err.error?.mensaje || err.message}`,
            tipo: 'danger'
          });
        }
      });
  }

  eliminarTopicoKafka(nombre: string): void {
    if (!confirm(`¿Eliminar definitivamente el tópico Kafka '${nombre}'?`)) return;

    this.cargando = true;
    this.streamingAdminService.eliminarTopicoKafka(nombre).subscribe({
      next: () => {
        this.cargando = false;
        this.alerta.emit({
          mensaje: `Tópico '${nombre}' eliminado del clúster Kafka.`,
          tipo: 'info'
        });
        this.cargarInfoStreaming();
      },
      error: (err) => {
        this.cargando = false;
        this.alerta.emit({
          mensaje: `Error al eliminar tópico: ${err.error?.mensaje || err.message}`,
          tipo: 'danger'
        });
      }
    });
  }

  guardarNuevoBindingRabbit(): void {
    if (!this.nuevoBinding.destination || !this.nuevoBinding.exchange || !this.nuevoBinding.routingKey) {
      this.alerta.emit({
        mensaje: 'Completa todos los campos para el binding de RabbitMQ.',
        tipo: 'danger'
      });
      return;
    }

    this.cargando = true;
    this.streamingAdminService.crearBindingRabbit(this.nuevoBinding).subscribe({
      next: () => {
        this.cargando = false;
        this.alerta.emit({
          mensaje: `Binding creado exitosamente: ${this.nuevoBinding.exchange} -> ${this.nuevoBinding.destination} [${this.nuevoBinding.routingKey}]`,
          tipo: 'success'
        });
        this.nuevoBinding.destination = '';
        this.nuevoBinding.routingKey = '';
      },
      error: (err) => {
        this.cargando = false;
        this.alerta.emit({
          mensaje: `Error al crear binding en RabbitMQ: ${err.error?.mensaje || err.message}`,
          tipo: 'danger'
        });
      }
    });
  }
}
