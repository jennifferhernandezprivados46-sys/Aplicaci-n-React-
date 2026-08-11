import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { BookOpen, PlusCircle, CheckCircle, AlertCircle, Loader, Library, Search } from 'lucide-react';

// Configura tus claves de Supabase (reemplaza con tus variables de entorno)
const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL || 'https://tu-proyecto.supabase.co';
const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY || 'tu-anon-key';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function App() {
  // --- ESTADOS DE LA BASE DE DATOS ---
  const [libros, setLibros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorDb, setErrorDb] = useState(null);

  // --- ESTADOS DEL FORMULARIO ---
  const [formData, setFormData] = useState({
    titulo: '',
    autor: '',
    categoria: '',
    anio: '',
    portada_url: '',
    descripcion: ''
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // 1. OBTENER LIBROS DESDE SUPABASE
  const fetchLibros = async () => {
    try {
      setLoading(true);
      setErrorDb(null);
      const { data, error } = await supabase
        .from('libros')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setLibros(data || []);
    } catch (err) {
      setErrorDb(err.message || 'Error al cargar los libros de la base de datos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLibros();
  }, []);

  // 2. VALIDACIÓN DINÁMICA EN TIEMPO REAL
  const validateField = (name, value) => {
    let error = '';
    const currentYear = new Date().getFullYear();

    switch (name) {
      case 'titulo':
        if (!value.trim()) error = 'El título es obligatorio.';
        else if (value.trim().length < 2) error = 'El título debe tener al menos 2 caracteres.';
        break;
      case 'autor':
        if (!value.trim()) error = 'El autor es obligatorio.';
        else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s.]+$/.test(value)) error = 'El autor solo debe contener letras.';
        break;
      case 'categoria':
        if (!value) error = 'Selecciona una categoría.';
        break;
      case 'anio':
        if (!value) error = 'El año es obligatorio.';
        else if (isNaN(value) || value < 1000 || value > currentYear) {
          error = `Ingresa un año válido (entre 1000 y ${currentYear}).`;
        }
        break;
      case 'portada_url':
        if (value && !/^https?:\/\/.+\.(jpg|jpeg|png|webp|svg)/i.test(value)) {
          error = 'Ingresa una URL válida de imagen (http/https con extensión válida).';
        }
        break;
      case 'descripcion':
        if (!value.trim()) error = 'La descripción es obligatoria.';
        else if (value.trim().length < 10) error = 'La descripción debe tener al menos 10 caracteres.';
        break;
      default:
        break;
    }
    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Validar en tiempo real si el campo ya ha sido tocado
    if (touched[name]) {
      const error = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const error = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const validateAll = () => {
    const newErrors = {};
    Object.keys(formData).forEach((key) => {
      const error = validateField(key, formData[key]);
      if (error) newErrors[key] = error;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 3. REGISTRAR NUEVO LIBRO EN SUPABASE
  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({
      titulo: true,
      autor: true,
      categoria: true,
      anio: true,
      portada_url: true,
      descripcion: true
    });

    if (!validateAll()) return;

    try {
      setSubmitting(true);
      const payload = {
        titulo: formData.titulo.trim(),
        autor: formData.autor.trim(),
        categoria: formData.categoria,
        anio: parseInt(formData.anio, 10),
        portada_url: formData.portada_url.trim() || 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=400',
        descripcion: formData.descripcion.trim()
      };

      const { error } = await supabase.from('libros').insert([payload]);
      if (error) throw error;

      setSuccessMessage('¡Libro registrado exitosamente en el catálogo!');
      setFormData({ titulo: '', autor: '', categoria: '', anio: '', portada_url: '', descripcion: '' });
      setTouched({});
      setErrors({});
      fetchLibros(); // Recargar catálogo

      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err) {
      alert(`Error al guardar: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* SECCIÓN 1: LANDING PAGE */}
      <header className="bg-indigo-900 text-white shadow-lg">
        <nav className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <BookOpen className="h-8 w-8 text-indigo-400" />
            <span className="text-2xl font-bold tracking-wide">BiblioTech</span>
          </div>
          <a
            href="#catalogo"
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-medium transition"
          >
            Explorar Catálogo
          </a>
        </nav>

        {/* HERO */}
        <div className="max-w-7xl mx-auto px-6 py-20 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mb-6">
              Tu portal centralizado para la gestión y descubrimiento de literatura.
            </h1>
            <p className="text-indigo-200 text-lg mb-8">
              BiblioTech conecta lectores con obras extraordinarias. Explora un catálogo dinámico alimentado en tiempo real o contribuye agregando tus libros favoritos a la colección comunitaria.
            </p>
            <div className="flex space-x-4">
              <a
                href="#registrar"
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold px-6 py-3 rounded-lg shadow-md transition flex items-center space-x-2"
              >
                <PlusCircle className="w-5 h-5" />
                <span>Registrar un Libro</span>
              </a>
            </div>
          </div>
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&q=80&w=800"
              alt="Biblioteca con estantes de libros"
              className="rounded-2xl shadow-2xl object-cover h-96 w-full"
            />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-16 space-y-20">
        {/* SECCIÓN 2: MOSTRAR INFORMACIÓN DESDE LA BASE DE DATOS */}
        <section id="catalogo">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
                <Library className="text-indigo-600" /> Catálogo de Libros
              </h2>
              <p className="text-slate-600">Registros sincronizados dinámicamente desde la base de datos.</p>
            </div>
          </div>

          {/* Renderizado condicional: Carga */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <Loader className="w-10 h-10 text-indigo-600 animate-spin" />
              <p className="text-slate-600 font-medium">Consultando Supabase...</p>
            </div>
          )}

          {/* Renderizado condicional: Error */}
          {!loading && errorDb && (
            <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-r-lg flex items-start space-x-3">
              <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-red-800 font-bold">Error de conexión</h3>
                <p className="text-red-700 text-sm mt-1">{errorDb}</p>
                <button
                  onClick={fetchLibros}
                  className="mt-3 text-sm font-semibold text-red-600 underline hover:text-red-800"
                >
                  Reintentar
                </button>
              </div>
            </div>
          )}

          {/* Renderizado condicional: Éxito con datos vacíos */}
          {!loading && !errorDb && libros.length === 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-8 text-center">
              <p className="text-amber-800 text-lg">No hay libros registrados aún en la base de datos.</p>
              <p className="text-amber-600 text-sm mt-1">Sé el primero en agregar uno utilizando el formulario de abajo.</p>
            </div>
          )}

          {/* Renderizado condicional: Éxito con lista de libros */}
          {!loading && !errorDb && libros.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {libros.map((libro) => (
                <div
                  key={libro.id}
                  className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition flex flex-col border border-slate-100"
                >
                  <img
                    src={libro.portada_url}
                    alt={libro.titulo}
                    className="h-60 w-full object-cover"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=400';
                    }}
                  />
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="inline-block bg-indigo-100 text-indigo-800 text-xs font-semibold px-2.5 py-1 rounded-full mb-2">
                        {libro.categoria}
                      </span>
                      <h3 className="text-xl font-bold text-slate-900 mb-1">{libro.titulo}</h3>
                      <p className="text-sm font-medium text-slate-500 mb-3">
                        por {libro.autor} ({libro.anio})
                      </p>
                      <p className="text-slate-600 text-sm line-clamp-3">{libro.descripcion}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* SECCIÓN 3: FORMULARIO PARA AGREGAR NUEVOS REGISTROS */}
        <section id="registrar" className="bg-white rounded-2xl shadow-xl p-8 border border-slate-200">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <PlusCircle className="text-emerald-600" /> Añadir Nuevo Libro
            </h2>
            <p className="text-slate-600 text-sm">Completa los campos con las validaciones en tiempo real requeridas.</p>
          </div>

          {successMessage && (
            <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-lg flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Campo: Título */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Título del libro *</label>
                <input
                  type="text"
                  name="titulo"
                  value={formData.titulo}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Ej: Cien años de soledad"
                  className={`w-full px-4 py-2.5 rounded-lg border text-sm transition focus:outline-none ${
                    touched.titulo && errors.titulo
                      ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                      : 'border-slate-300 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500'
                  }`}
                />
                {touched.titulo && errors.titulo && (
                  <p className="text-red-500 text-xs mt-1">{errors.titulo}</p>
                )}
              </div>

              {/* Campo: Autor */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Autor *</label>
                <input
                  type="text"
                  name="autor"
                  value={formData.autor}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Ej: Gabriel García Márquez"
                  className={`w-full px-4 py-2.5 rounded-lg border text-sm transition focus:outline-none ${
                    touched.autor && errors.autor
                      ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                      : 'border-slate-300 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500'
                  }`}
                />
                {touched.autor && errors.autor && (
                  <p className="text-red-500 text-xs mt-1">{errors.autor}</p>
                )}
              </div>

              {/* Campo: Categoría */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Categoría *</label>
                <select
                  name="categoria"
                  value={formData.categoria}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full px-4 py-2.5 rounded-lg border text-sm transition focus:outline-none ${
                    touched.categoria && errors.categoria
                      ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                      : 'border-slate-300 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500'
                  }`}
                >
                  <option value="">-- Selecciona una categoría --</option>
                  <option value="Ficción">Ficción</option>
                  <option value="No Ficción">No Ficción</option>
                  <option value="Ciencia Ficción">Ciencia Ficción</option>
                  <option value="Historia">Historia</option>
                  <option value="Tecnología">Tecnología</option>
                  <option value="Fantasía">Fantasía</option>
                </select>
                {touched.categoria && errors.categoria && (
                  <p className="text-red-500 text-xs mt-1">{errors.categoria}</p>
                )}
              </div>

              {/* Campo: Año */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Año de Publicación *</label>
                <input
                  type="number"
                  name="anio"
                  value={formData.anio}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Ej: 1967"
                  className={`w-full px-4 py-2.5 rounded-lg border text-sm transition focus:outline-none ${
                    touched.anio && errors.anio
                      ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                      : 'border-slate-300 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500'
                  }`}
                />
                {touched.anio && errors.anio && (
                  <p className="text-red-500 text-xs mt-1">{errors.anio}</p>
                )}
              </div>
            </div>

            {/* Campo: URL de la Portada */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">URL de la Portada (Opcional)</label>
              <input
                type="url"
                name="portada_url"
                value={formData.portada_url}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="https://ejemplo.com/portada.jpg"
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition focus:outline-none ${
                  touched.portada_url && errors.portada_url
                    ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                    : 'border-slate-300 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500'
                }`}
              />
              {touched.portada_url && errors.portada_url && (
                <p className="text-red-500 text-xs mt-1">{errors.portada_url}</p>
              )}
            </div>

            {/* Campo: Descripción */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Resumen o Descripción *</label>
              <textarea
                name="descripcion"
                rows="4"
                value={formData.descripcion}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Escribe una breve sinopsis del libro..."
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition focus:outline-none ${
                  touched.descripcion && errors.descripcion
                    ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                    : 'border-slate-300 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500'
                }`}
              ></textarea>
              {touched.descripcion && errors.descripcion && (
                <p className="text-red-500 text-xs mt-1">{errors.descripcion}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold py-3 rounded-lg transition shadow-md flex items-center justify-center space-x-2"
            >
              {submitting ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  <span>Guardando en Supabase...</span>
                </>
              ) : (
                <span>Registrar Libro</span>
              )}
            </button>
          </form>
        </section>
      </main>

      <footer className="bg-slate-900 text-slate-400 py-8 text-center text-sm border-t border-slate-800">
        <p>© BiblioTech - Proyecto de Biblioteca Web con backend en Supabase.</p>
      </footer>
    </div>
  );
}