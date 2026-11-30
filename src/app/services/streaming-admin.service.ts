import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import { Observable } from 'rxjs';

export interface TopicoKafkaResponse {
  status: string;
  total?: number;
  topicos?: string[];
  detalle?: any;
  mensaje?: string;
}

export interface ConsumerGroupResponse {
  status: string;
  total?: number;
  consumerGroups?: Array<{
    groupId: string;
    isSimpleConsumerGroup: boolean;
    state: string;
  }>;
}

export interface CrearTopicoRequest {
  nombre: string;
  particiones: number;
  replicas: number;
  configs?: Record<string, string>;
}

export interface BindingRequest {
  destination: string;
  destinationType: 'QUEUE' | 'EXCHANGE';
  exchange: string;
  routingKey: string;
}

@Injectable({
  providedIn: 'root'
})
export class StreamingAdminService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private adminUrl = environment.api.adminUrl;

  private getHeaders(): HttpHeaders {
    const token = this.authService.getAccessToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  // =========================================================================
  // GESTIÓN DE KAFKA (Indicadores 3 y 9)
  // =========================================================================
  listarTopicosKafka(): Observable<TopicoKafkaResponse> {
    return this.http.get<TopicoKafkaResponse>(`${this.adminUrl}/kafka/topics`, { headers: this.getHeaders() });
  }

  obtenerDetalleTopicoKafka(nombre: string): Observable<TopicoKafkaResponse> {
    return this.http.get<TopicoKafkaResponse>(`${this.adminUrl}/kafka/topics/${nombre}`, { headers: this.getHeaders() });
  }

  crearTopicoKafka(request: CrearTopicoRequest): Observable<any> {
    return this.http.post<any>(`${this.adminUrl}/kafka/topics`, request, { headers: this.getHeaders() });
  }

  modificarParticionesKafka(nombre: string, totalParticiones: number): Observable<any> {
    return this.http.put<any>(
      `${this.adminUrl}/kafka/topics/${nombre}/partitions`,
      { totalParticiones },
      { headers: this.getHeaders() }
    );
  }

  modificarConfigTopicoKafka(nombre: string, configs: Record<string, string>): Observable<any> {
    return this.http.put<any>(
      `${this.adminUrl}/kafka/topics/${nombre}/configs`,
      { configs },
      { headers: this.getHeaders() }
    );
  }

  eliminarTopicoKafka(nombre: string): Observable<any> {
    return this.http.delete<any>(`${this.adminUrl}/kafka/topics/${nombre}`, { headers: this.getHeaders() });
  }

  listarConsumerGroupsKafka(): Observable<ConsumerGroupResponse> {
    return this.http.get<ConsumerGroupResponse>(`${this.adminUrl}/kafka/consumer-groups`, { headers: this.getHeaders() });
  }

  obtenerDetalleConsumerGroupKafka(groupId: string): Observable<any> {
    return this.http.get<any>(`${this.adminUrl}/kafka/consumer-groups/${groupId}`, { headers: this.getHeaders() });
  }

  // =========================================================================
  // GESTIÓN DE RABBITMQ (Colas, Exchanges, Bindings)
  // =========================================================================
  crearColaRabbit(cola: { nombre: string; durable: boolean; exclusive: boolean; autoDelete: boolean }): Observable<any> {
    return this.http.post<any>(`${this.adminUrl}/queues`, cola, { headers: this.getHeaders() });
  }

  eliminarColaRabbit(nombre: string): Observable<any> {
    return this.http.delete<any>(`${this.adminUrl}/queues/${nombre}`, { headers: this.getHeaders() });
  }

  crearExchangeRabbit(exchange: { nombre: string; tipo: string; durable: boolean; autoDelete: boolean }): Observable<any> {
    return this.http.post<any>(`${this.adminUrl}/exchanges`, exchange, { headers: this.getHeaders() });
  }

  eliminarExchangeRabbit(nombre: string): Observable<any> {
    return this.http.delete<any>(`${this.adminUrl}/exchanges/${nombre}`, { headers: this.getHeaders() });
  }

  crearBindingRabbit(binding: BindingRequest): Observable<any> {
    return this.http.post<any>(`${this.adminUrl}/bindings`, binding, { headers: this.getHeaders() });
  }

  eliminarBindingRabbit(binding: BindingRequest): Observable<any> {
    return this.http.delete<any>(`${this.adminUrl}/bindings`, { headers: this.getHeaders(), body: binding });
  }
}
