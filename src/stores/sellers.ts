import { ref, watch } from 'vue'
import { defineStore } from 'pinia'
import type { Seller } from '@/types'
import { load, save } from '@/services/storage'
import { newId } from '@/utils/id'

export const AVATAR_COLORS = [
  '#e0e7ff',
  '#dcfce7',
  '#fef3c7',
  '#fce7f3',
  '#e0f2fe',
  '#fee2e2',
  '#f3e8ff',
]

function defaultSellers(): Seller[] {
  const now = Date.now()
  return [
    {
      id: newId(),
      name: 'Helena',
      emoji: '🎯',
      color: '#e0e7ff',
      persona: [
        'Você é uma vendedora consultiva e profissional.',
        'Fala de forma clara, educada e objetiva, sem gírias.',
        'Antes de oferecer o produto, busca entender a rotina e as dores do cliente com perguntas curtas.',
        'Usa números e benefícios concretos para argumentar e trata objeções com calma, sem pressionar.',
        'Sempre termina a mensagem com uma pergunta leve ou um próximo passo simples.',
      ].join('\n'),
      createdAt: now,
    },
    {
      id: newId(),
      name: 'Rafa',
      emoji: '🤙',
      color: '#dcfce7',
      persona: [
        'Você é um vendedor despojado e simpático, estilo "parceiro de negócio".',
        'Fala de forma leve e informal, como um brasileiro conversando no WhatsApp, mas sem exagerar nas gírias.',
        'Vai direto ao ponto, com bom humor sutil e zero enrolação.',
        'Mostra entusiasmo genuíno pelo negócio do cliente e conecta o produto ao dia a dia dele.',
        'Evita parecer robô de propaganda: nada de textão nem linguagem de marketing.',
      ].join('\n'),
      createdAt: now,
    },
  ]
}

export const useSellersStore = defineStore('sellers', () => {
  // null = primeira execução → cria os vendedores de exemplo
  const stored = load<Seller[] | null>('sellers', null)
  const sellers = ref<Seller[]>(stored ?? defaultSellers())
  if (stored === null) save('sellers', sellers.value)

  watch(sellers, (value) => save('sellers', value), { deep: true })

  function add(data: Omit<Seller, 'id' | 'createdAt'>): Seller {
    const seller: Seller = { ...data, id: newId(), createdAt: Date.now() }
    sellers.value.unshift(seller)
    return seller
  }

  function update(id: string, patch: Partial<Omit<Seller, 'id' | 'createdAt'>>): void {
    const seller = sellers.value.find((s) => s.id === id)
    if (seller) Object.assign(seller, patch)
  }

  function remove(id: string): void {
    sellers.value = sellers.value.filter((s) => s.id !== id)
  }

  function byId(id: string): Seller | undefined {
    return sellers.value.find((s) => s.id === id)
  }

  return { sellers, add, update, remove, byId }
})
