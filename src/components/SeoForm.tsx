'use client';

import { useState } from 'react';
import type { SeoInput } from '@/types/seo';

const CATEGORIES = [
  'Электроника / Смартфоны',
  'Электроника / Ноутбуки',
  'Электроника / Аксессуары',
  'Одежда / Мужская',
  'Одежда / Женская',
  'Дом / Мебель',
  'Дом / Техника',
  'Спорт / Фитнес',
  'Красота / Уход',
];

interface Props {
  onSubmit: (input: SeoInput) => void;
  isLoading: boolean;
}

export default function SeoForm({ onSubmit, isLoading }: Props) {
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [keywords, setKeywords] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (productName.trim().length < 2) e.product_name = 'Минимум 2 символа';
    const cat = category === '_other' ? customCategory : category;
    if (cat.trim().length < 2) e.category = 'Минимум 2 символа';
    if (!keywords.trim()) e.keywords = 'Введите ключевые слова';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      product_name: productName.trim(),
      category: (category === '_other' ? customCategory : category).trim(),
      keywords: keywords.trim(),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="product_name" className="block text-xs uppercase tracking-widest text-amber-500 mb-2">
          Название товара
        </label>
        <input
          id="product_name"
          type="text"
          value={productName}
          onChange={(e) => setProductName(e.target.value)}
          placeholder="iPhone 15 Pro Max 256GB"
          className="w-full bg-zinc-900 border border-zinc-700 px-4 py-3 text-zinc-100 placeholder:text-zinc-600 focus:border-amber-500 focus:outline-none transition-colors"
        />
        {errors.product_name && <p className="text-red-500 text-xs mt-1">{errors.product_name}</p>}
      </div>

      <div>
        <label htmlFor="category" className="block text-xs uppercase tracking-widest text-amber-500 mb-2">
          Категория
        </label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full bg-zinc-900 border border-zinc-700 px-4 py-3 text-zinc-100 focus:border-amber-500 focus:outline-none transition-colors"
        >
          <option value="">Выберите категорию</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
          <option value="_other">Другая...</option>
        </select>
        {category === '_other' && (
          <input
            type="text"
            value={customCategory}
            onChange={(e) => setCustomCategory(e.target.value)}
            placeholder="Своя категория"
            className="w-full mt-2 bg-zinc-900 border border-zinc-700 px-4 py-3 text-zinc-100 placeholder:text-zinc-600 focus:border-amber-500 focus:outline-none transition-colors"
          />
        )}
        {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}
      </div>

      <div>
        <label htmlFor="keywords" className="block text-xs uppercase tracking-widest text-amber-500 mb-2">
          Ключевые слова
        </label>
        <textarea
          id="keywords"
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
          placeholder="OLED, 5G, камера 108МП, быстрая зарядка"
          rows={3}
          className="w-full bg-zinc-900 border border-zinc-700 px-4 py-3 text-zinc-100 placeholder:text-zinc-600 focus:border-amber-500 focus:outline-none transition-colors resize-none"
        />
        <p className="text-zinc-600 text-xs mt-1">Через запятую</p>
        {errors.keywords && <p className="text-red-500 text-xs mt-1">{errors.keywords}</p>}
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-amber-500 text-black font-bold uppercase tracking-widest py-4 hover:bg-amber-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {isLoading ? 'Генерация...' : 'Generate SEO'}
      </button>
    </form>
  );
}
