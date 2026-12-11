import { TrainingGuideBrief } from '../types';

/**
 * Brief vacío reutilizable para crear una guía nueva desde cero
 * (estado vacío de la guía y botón "Limpiar" del editor de brief).
 */
export const EMPTY_GUIDE_BRIEF: TrainingGuideBrief = {
  productName: '',
  shortDescription: '',
  role1Name: 'Administrador / Dueño',
  role1Tasks: ['', ''],
  role2Name: 'Operador / Asesor',
  role2Tasks: ['', ''],
  frictionPoints: ['', ''],
  systemTerms: ['', ''],
  supportChannel: '',
  supportResponseTime: '',
};
