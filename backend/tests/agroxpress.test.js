const { validarRegistro, validarCultivo } = require('../src/middleware/validar');
const { esAgricultor } = require('../src/middleware/auth');
const RegistroVenta = require('../src/models/RegistroVenta');

function crearResMock() {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

describe('Pruebas unitarias de modulos AgroXpress', () => {
    test('1. validarRegistro rechaza un correo invalido con HTTP 400', () => {
        const req = { body: { nombre: 'Jeimy', email: 'correo-malo', password: 'password123' } };
        const res = crearResMock();
        const next = jest.fn();

        validarRegistro(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ mensaje: 'Correo electrónico inválido' });
        expect(next).not.toHaveBeenCalled();
    });

    test('2. validarRegistro permite avanzar (next) cuando los datos son validos', () => {
        const req = { body: { nombre: 'Jeimy', email: 'jeimy@agroxpress.co', password: 'password123' } };
        const res = crearResMock();
        const next = jest.fn();

        validarRegistro(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
        expect(res.status).not.toHaveBeenCalled();
    });

    test('3. validarCultivo rechaza cantidadDisponible negativa con HTTP 400', () => {
        const req = {
            body: {
                nombreProducto: 'Papa Criolla',
                categoria: 'Tuberculos',
                cantidadDisponible: -5,
                precioPorUnidad: 2500
            }
        };
        const res = crearResMock();
        const next = jest.fn();

        validarCultivo(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ mensaje: 'Cantidad válida requerida' });
        expect(next).not.toHaveBeenCalled();
    });

    test('4. esAgricultor bloquea con HTTP 403 si el usuario es comprador', () => {
        const req = { usuario: { tipo: 'comprador' } };
        const res = crearResMock();
        const next = jest.fn();

        esAgricultor(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(res.json).toHaveBeenCalledWith({ mensaje: 'Solo agricultores pueden hacer esto' });
        expect(next).not.toHaveBeenCalled();
    });

    test('5. RegistroVenta.generarHuella genera hash SHA-256 deterministico de 64 caracteres', () => {
        const datos = {
            ofertaId: '65f1a2b3c4d5e6f7a8b9c0d1',
            agricultorId: '65f1a2b3c4d5e6f7a8b9c0d2',
            compradorId: '65f1a2b3c4d5e6f7a8b9c0d3',
            nombreProducto: 'Papa Criolla',
            cantidad: 50,
            unidadMedida: 'kg',
            precioUnitario: 2500,
            totalVenta: 125000,
            fechaVenta: '2026-11-28T10:00:00.000Z',
            hashAnterior: 'GENESIS'
        };

        const huella1 = RegistroVenta.generarHuella(datos);
        const huella2 = RegistroVenta.generarHuella(datos);

        expect(huella1).toMatch(/^[a-f0-9]{64}$/);
        expect(huella1).toBe(huella2);
    });
});
