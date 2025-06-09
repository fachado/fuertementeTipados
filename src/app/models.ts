// Types

export type Cliente = {
    id: string | undefined
    email:string;
    nombre:string;
    apellido:string
    dni:string;
    edad:number;
    foto:string;
    rol: Role;
    estado:Estado;
}

// Chekear creacion de usuario anonimo
export type ClienteAnonimo = {
    id: string | undefined
    email:string;
    dni:string;
    edad:number;
    foto:string;
    rol: Role;
}

export type ListaDeEspera = {
    cliente: Cliente;
    estado: Estado;
}

export type Mesa = {
    numero:number;
    descripcion:string;
    capacidad:number;
}

// Enums

export enum Role {
    cliente = 'cliente',
    clienteAnonimo = 'clienteAnonimo',
    supervisor = 'supervisor',
    maiter = 'maitre',
    mozo = 'mozo',
    bartender = 'bartender',
    cocinero = 'cocinero', 
}

export enum Estado {
  Pendiente = 0,
  Aceptado = 1,
  Rechazado = 2
}
