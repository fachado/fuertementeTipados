import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment.prod';
import { createClient } from '@supabase/supabase-js';
import { Cliente, Mesa, ClienteMesa, Pedido, EstadoMesas, EstadoListaDeEspera, ListaDeEspera, Producto, ItemPedido, EstadoPedido, EstadoProducto } from 'src/app/models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  supabase = createClient(environment.apiUrl, environment.publicAnonKey);
  constructor() { }

  async login(email: string, password: string) {
    const { data: authData, error: authError } = await this.supabase.auth.signInWithPassword({
      email,
      password
    });

    if (authError) {
      return { error: authError, user: null };
    }

    const userId = authData.user?.id;
    if (!userId) {
      return { error: new Error("No se pudo obtener el ID del usuario."), user: null };
    }

    // Traemos info del cliente
    const { data: usuarioData, error: usuarioError } = await this.supabase
      .from("clientes")
      .select("id, nombre, apellido, email, dni, edad, foto, alta, rol")
      .eq("id", userId)
      .single();

    if (usuarioError) {
      return { error: usuarioError, user: null };
    }

    if (!usuarioData) {
      return { error: { message: "Usuario no encontrado." }, user: null };
    }

    if (usuarioData.alta == 2) {
      return { error: { message: "denied" }, user: null };
    }

    if (usuarioData.alta !== 1) {
      return { error: { message: "alta_false" }, user: null };
    }

    // Devolvemos datos combinados del auth y del cliente
    return {
      error: null,
      user: {
        ...usuarioData,
        id: userId,
        email: authData.user.email
      }
    };
  }


  async register(email: string, password: string, username: string) {
    return await this.supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username: username
        }
      }
    });
  }

  async uploadUserImage(file: Blob, userId: string | undefined): Promise<string | null> {
    const filePath = `usuarios/${userId}.jpg`;

    const { error } = await this.supabase.storage
      .from('usuarios')
      .upload(filePath, file, {
        contentType: file.type,
        upsert: true,
      });

    if (error) {
      console.error('Error al subir la imagen:', error);
      return null;
    }

    const { data } = this.supabase.storage.from('usuarios').getPublicUrl(filePath);
    return data.publicUrl;
  }

  async getProductos() {
    const { data, error } = await this.supabase
      .from("productos")
      .select("*");

    if (error) {
      console.error("Error al obtener clientes pendientes de alta:", error);
      return [];
    }

    return data as Producto[];
  }


  async createCliente(clienteData: {
    id: string | undefined,
    nombre: string;
    apellido?: string;
    email?: string;
    dni?: string;
    edad?: number;
    foto?: string;
    alta: number;
    rol: string;
  }) {
    const { data, error } = await this.supabase
      .from('clientes')
      .insert([clienteData]);

    if (error) {
      console.error('Error al crear cliente:', error.message);
      throw error;
    }

    return data;
  }

  async getClientesPendientesDeAlta() {
    const { data, error } = await this.supabase
      .from("clientes")
      .select("*")
      .eq("alta", 0);

    if (error) {
      console.error("Error al obtener clientes pendientes de alta:", error);
      return [];
    }

    return data;
  }

  async logout() {
    return await this.supabase.auth.signOut();
  }

  async getSession() {
    const { data } = await this.supabase.auth.getSession();
    return data.session;
  }

  async getSessionUser() {
    const { data } = await this.supabase.auth.getUser();
    console.log('Usuario completo:', data.user);
    return data.user?.user_metadata?.['username'] || null;
  }

  async rechazarCliente(clienteId: string) {
    // 1. Modificar el campo 'alta' a false en la tabla 'clientes'
    const { error: updateError } = await this.supabase
      .from("clientes")
      .update({ alta: 2 })
      .eq("id", clienteId);

    if (updateError) {
      console.error("Error al desactivar cliente:", updateError.message);
      throw updateError;
    }

    return true;
  }

  async aceptarCliente(clienteId: string) {
    const { error: updateError } = await this.supabase
      .from("clientes")
      .update({ alta: 1 })
      .eq("id", clienteId);

    if (updateError) {
      console.error("Error al aceptar cliente:", updateError.message);
      throw updateError;
    }

    return true;
  }

  async getListaDeEspera() {
    // 1. Traer los IDs de clientes asignados a mesas
    const { data: clientesAsignados, error: errorAsignados } = await this.supabase
      .from("mesas_clientes")
      .select("cliente_id");

    if (errorAsignados) {
      console.error("Error al obtener clientes asignados:", errorAsignados);
      return [];
    }

    const idsAsignados = clientesAsignados.map(item => item.cliente_id);

    // 2. Consultar lista de espera y excluir los IDs
    let query = this.supabase
      .from("lista_de_espera")
      .select("*, cliente:cliente_id(*)")
      .eq("estado", 0);

    // Solo aplicamos el filtro si hay IDs a excluir
    if (idsAsignados.length > 0) {
      query = query.not("cliente_id", "in", `(${idsAsignados.join(",")})`);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error al obtener clientes en lista de espera:", error);
      return [];
    }

    return data;
  }

  // Escribir  metodo para que el usuario se pueda sentar en la mensa. Hay que cambiar el estado de mesas-clientes a  
  async sentarseEnMesa() {
    const { data: sessionData } = await this.supabase.auth.getUser();
    const userId = sessionData.user?.id;


    const { data, error } = await this.supabase
      .from("mesas_clientes")
      .update({ estado: EstadoListaDeEspera.Sentado })  // <-- el nuevo estado
      .eq("estado", EstadoListaDeEspera.Asginado)
      .eq("cliente_id", userId);

    if (error) {
      console.error("Error actualizando estado a Sentado:", error);
      throw error;
    }

    return data;
  }

  async getMesaAsginada() {
    const { data: sessionData } = await this.supabase.auth.getUser();
    const userId = sessionData.user?.id;
    console.log(userId)
    let query = this.supabase
      .from("mesas_clientes")
      .select("*")
      .eq("cliente_id", userId)
      .in("estado", [EstadoListaDeEspera.Sentado, EstadoListaDeEspera.Asginado])
      .single();

    const { data, error } = await query;

    if (error) {
      console.error("Error al obtener mesa asignada:", error);
      return null;
    }

    return data?.mesa_id;
  }

  async ingresarEnListaDeEspera() {
    const { data: sessionData } = await this.supabase.auth.getUser();
    const userId = sessionData.user?.id;

    const listaDeEspera = {
      cliente_id: userId,
      estado: EstadoListaDeEspera.Esperando
    };

    const { data, error } = await this.supabase
      .from('lista_de_espera')
      .insert([listaDeEspera]);

    if (error) {
      console.error('Error al insertar en lista de espera:', error);
      return { error };
    }

    return { data };
  }

  async estaEnListaDeEspera(): Promise<boolean> {

    const { data: sessionData } = await this.supabase.auth.getUser();
    const userId = sessionData.user?.id;

    const { data, error } = await this.supabase
      .from("lista_de_espera")
      .select("id")
      .eq("cliente_id", userId)
      .eq("estado", EstadoListaDeEspera.Esperando) // Solo los que están realmente en espera
      .maybeSingle();

    if (error) {
      console.error("Error al verificar si el cliente está en la lista de espera:", error);
      return false;
    }

    return !!data;
  }

  async estaSentadoEnMesa(clienteId: string): Promise<boolean> {
    const { data, error } = await this.supabase
      .from("lista_de_espera")
      .select("id")
      .eq("cliente_id", clienteId)
      .eq("estado", EstadoListaDeEspera.Sentado)
      .maybeSingle();

    if (error) {
      console.error("Error al verificar si el cliente está sentado en mesa:", error);
      return false;
    }

    return !!data;
  }

  async estaAsignadoAUnaMesa(clienteId: string): Promise<boolean> {
    const { data, error } = await this.supabase
      .from("lista_de_espera")
      .select("id")
      .eq("cliente_id", clienteId)
      .eq("estado", EstadoListaDeEspera.Asginado)
      .maybeSingle();

    if (error) {
      console.error("Error al verificar si el cliente está sentado en mesa:", error);
      return false;
    }

    return !!data;
  }


  async getMesas(): Promise<Mesa[] | null> {
    const { data, error } = await this.supabase
      .from('mesas')
      .select("*")

    if (error) {
      console.error("Error al obtener mesas:", error);
      return null;
    }
    return data as Mesa[];
  }

  async getClienteById(id: string | undefined): Promise<Cliente | null> {
    if (!id) return null;
    const { data, error } = await this.supabase
      .from("clientes")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error al obtener cliente", error);
      return null;
    }
    return data as Cliente;
  }

  async asignarClienteAMesa(cliente: Cliente, mesa: Mesa) {

    let clienteMesa: ClienteMesa = {
      cliente_id: cliente.id,
      mesa_id: mesa.id,
      estado: EstadoListaDeEspera.Asginado
    }

    const { data, error } = await this.supabase
      .from('mesas_clientes')
      .insert([clienteMesa]);

    const { error: updateError } = await this.supabase
      .from('mesas')
      .update({ estado: EstadoMesas.Ocupada })
      .eq("id", mesa.id);

    if (updateError) {
      console.error('Error al actualizar el estado de la mesa:', updateError);
      return;
    }

  }

  async crearPreguntaDelCliente(pregunta: string, mesa: string): Promise<boolean> {
    const { data: sessionData } = await this.supabase.auth.getUser();
    const userId = sessionData.user?.id;

    const { error } = await this.supabase
      .from('preguntas_mozo')
      .insert([{
        id_cliente: userId,
        mesa,
        pregunta
      }]);

    if (error) {
      console.error('Error al crear pregunta del cliente:', error.message);
      return false;
    }

    return true;
  }

  async getPreguntasYRespuestasDelCliente(): Promise<any[]> {
    const { data: sessionData } = await this.supabase.auth.getUser();
    const userId = sessionData.user?.id;

    const { data, error } = await this.supabase
      .from('preguntas_mozo')
      .select('*')
      .eq('id_cliente', userId)
      .order('fecha_pregunta', { ascending: false });

    if (error) {
      console.error('Error al obtener preguntas del cliente:', error.message);
      return [];
    }

    return data;
  }

  async generarOrden(pedido: ItemPedido[]) {
    const { data: sessionData } = await this.supabase.auth.getUser();
    const userId = sessionData.user?.id;

    if (!userId) {
      throw new Error('Usuario no autenticado');
    }

    // Create the main order
    const { data, error } = await this.supabase
      .from('pedidos')
      .insert({
        cliente_id: userId,
        estado: EstadoPedido.PendienteDeAprobacion,
        mesa_id: this.getMesaAsginada()
      })
      .select();

    if (error) {
      throw new Error(`Error creating order: ${error.message}`);
    }

    const pedido_id = data[0].id;
    console.log('Created order:', data);

    const itemsToInsert: any[] = [];

    for (const item of pedido) {
      for (let i = 0; i < item.cantidad; i++) {
        itemsToInsert.push({
          pedido_id: pedido_id,
          producto_id: item.producto.id,
          estado: EstadoProducto.PedidoPendienteDeAprobacion,
        });
      }
    }

    if (itemsToInsert.length > 0) {
      const { data: itemsData, error: itemsError } = await this.supabase
        .from('pedidos_productos')
        .insert(itemsToInsert);

      if (itemsError) {
        console.error('Batch insert error:', itemsError);
        throw new Error(`Error creating order items: ${itemsError.message}`);
      }

      console.log(`Successfully inserted ${itemsToInsert.length} items`);
      return { order: data[0], items: itemsData };
    }

    return { order: data[0], items: [] };
  }

  async aceptarPedidoMozo(pedido: { id: number }) {
    const pedidoId = pedido.id;

    if (!pedidoId) {
      throw new Error('Pedido inválido: falta el ID');
    }

    // 1. Actualizar el estado del pedido
    const { error: pedidoError } = await this.supabase
      .from('pedidos')
      .update({ estado: EstadoPedido.ComandaEnviada })
      .eq('id', pedidoId);

    if (pedidoError) {
      console.error('Error actualizando el pedido:', pedidoError);
      throw new Error(`No se pudo actualizar el pedido: ${pedidoError.message}`);
    }

    // 2. Actualizar el estado de los productos del pedido
    const { error: productosError } = await this.supabase
      .from('pedidos_productos')
      .update({ estado: EstadoProducto.ComandaRecibida })
      .eq('pedido_id', pedidoId);

    if (productosError) {
      console.error('Error actualizando productos:', productosError);
      throw new Error(`No se pudo actualizar los productos: ${productosError.message}`);
    }

    console.log(`Pedido ${pedidoId} aceptado por mozo.`);
  }

  async rechazarPedidoMozo(pedido: { id: number }) {
    const pedidoId = pedido.id;

    if (!pedidoId) {
      throw new Error('Pedido inválido: falta el ID');
    }

    // 1. Actualizar el estado del pedido
    const { error: pedidoError } = await this.supabase
      .from('pedidos')
      .update({ estado: EstadoPedido.Terminado })
      .eq('id', pedidoId);

    if (pedidoError) {
      console.error('Error actualizando el pedido:', pedidoError);
      throw new Error(`No se pudo actualizar el pedido: ${pedidoError.message}`);
    }

    // 2. Actualizar el estado de los productos del pedido
    const { error: productosError } = await this.supabase
      .from('pedidos_productos')
      .update({ estado: EstadoProducto.Terminado })
      .eq('pedido_id', pedidoId);

    if (productosError) {
      console.error('Error actualizando productos:', productosError);
      throw new Error(`No se pudo actualizar los productos: ${productosError.message}`);
    }

    console.log(`Pedido ${pedidoId} aceptado por mozo.`);
  }




  async getPedidosPendientes(): Promise<Pedido[]> {
    const { data } = await this.supabase
      .from('pedidos')
      .select("*,mesa:mesa_id(*)")
      .eq('estado', EstadoPedido.PendienteDeAprobacion)

    return data as Pedido[];
  }

  async getProductosDePedido(pedidoId: number): Promise<any[]> {
    if (!pedidoId) {
      throw new Error('ID de pedido no proporcionado');
    }

    const { data, error } = await this.supabase
      .from('pedidos_productos')
      .select(`
      *,
      producto:producto_id (
        id, nombre, descripcion, precio, tiempoEstimadoDePreparacion
      )
    `)
      .eq('pedido_id', pedidoId);

    if (error) {
      console.error('Error al obtener productos del pedido:', error.message);
      throw error;
    }

    return data;
  }

  async clienteTienePedidoAceptado(): Promise<boolean> {
    const { data: sessionData } = await this.supabase.auth.getUser();
    const userId = sessionData.user?.id;

    if (!userId) {
      console.error("Usuario no autenticado");
      return false;
    }

    const { data, error } = await this.supabase
      .from("pedidos")
      .select("*")
      .eq("cliente_id", userId)
      .eq("estado", EstadoPedido.ComandaEnviada)
      .maybeSingle();

    if (error) {
      console.error("Error al verificar pedido pendiente:", error.message);
      return false;
    }

    return !!data;
  }

  async getPedidoAsignadoAlCliente(): Promise<Pedido | null> {
  const { data: sessionData } = await this.supabase.auth.getUser();
  const userId = sessionData.user?.id;

  if (!userId) {
    console.error("Usuario no autenticado");
    return null;
  }

  const { data, error } = await this.supabase
    .from("pedidos")
    .select("*")
    .eq("cliente_id", userId)
    .order("id", { ascending: false }) 
    .limit(1)
    .single();

  if (error) {
    console.error("Error al obtener pedido asignado:", error.message);
    return null;
  }

  return data as Pedido;
}



}
