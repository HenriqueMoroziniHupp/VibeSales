<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { Seller } from '@/types'
import BaseModal from '@/components/ui/BaseModal.vue'
import { AVATAR_COLORS } from '@/stores/sellers'

const props = defineProps<{
  open: boolean
  /** Vendedor em edição; ausente = criação */
  seller?: Seller | null
}>()

const emit = defineEmits<{
  close: []
  save: [data: Omit<Seller, 'id' | 'createdAt'>]
}>()

const EMOJI_OPTIONS = ['🎯', '🤙', '💼', '🚀', '😎', '🧠', '⚡', '🌟', '🤝', '💬']

const PERSONA_TEMPLATES = [
  {
    label: 'Profissional',
    text: [
      'Você é um vendedor consultivo e profissional.',
      'Fala de forma clara, educada e objetiva, sem gírias.',
      'Busca entender a dor do cliente com perguntas curtas antes de oferecer a solução.',
      'Argumenta com benefícios concretos e trata objeções com calma, sem pressionar.',
      'Sempre encerra com uma pergunta leve ou um próximo passo simples.',
    ].join('\n'),
  },
  {
    label: 'Despojado',
    text: [
      'Você é um vendedor despojado e simpático, estilo "parceiro de negócio".',
      'Fala de forma leve e informal, como um brasileiro no WhatsApp, sem exagerar nas gírias.',
      'Vai direto ao ponto, com bom humor sutil e zero enrolação.',
      'Mostra entusiasmo genuíno pelo negócio do cliente.',
      'Evita parecer robô de propaganda: nada de textão nem linguagem de marketing.',
    ].join('\n'),
  },
  {
    label: 'Direto ao ponto',
    text: [
      'Você é um vendedor extremamente objetivo.',
      'Mensagens curtas, sem rodeios e sem small talk desnecessário.',
      'Apresenta o valor do produto em uma frase e propõe o próximo passo logo.',
      'Educado, mas econômico nas palavras. Nunca envia textão.',
    ].join('\n'),
  },
]

const form = reactive({
  name: '',
  emoji: '🎯',
  color: AVATAR_COLORS[0]!,
  persona: '',
})

watch(
  () => props.open,
  (open) => {
    if (!open) return
    form.name = props.seller?.name ?? ''
    form.emoji = props.seller?.emoji ?? '🎯'
    form.color = props.seller?.color ?? AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]!
    form.persona = props.seller?.persona ?? ''
  },
)

function submit() {
  if (!form.name.trim() || !form.persona.trim()) return
  emit('save', {
    name: form.name.trim(),
    emoji: form.emoji || '🙂',
    color: form.color,
    persona: form.persona.trim(),
  })
}
</script>

<template>
  <BaseModal
    :open="open"
    :title="seller ? 'Editar vendedor' : 'Novo vendedor'"
    :width="560"
    @close="emit('close')"
  >
    <form @submit.prevent="submit">
      <div class="field">
        <label class="label" for="seller-name">Nome</label>
        <input id="seller-name" v-model="form.name" class="input" placeholder="Ex.: Helena" required />
      </div>

      <div class="field">
        <span class="label">Avatar</span>
        <div class="picker-row">
          <button
            v-for="emoji in EMOJI_OPTIONS"
            :key="emoji"
            type="button"
            class="emoji-option"
            :class="{ selected: form.emoji === emoji }"
            @click="form.emoji = emoji"
          >
            {{ emoji }}
          </button>
        </div>
        <div class="picker-row">
          <button
            v-for="color in AVATAR_COLORS"
            :key="color"
            type="button"
            class="color-option"
            :class="{ selected: form.color === color }"
            :style="{ background: color }"
            :aria-label="`Cor ${color}`"
            @click="form.color = color"
          />
        </div>
      </div>

      <div class="field">
        <label class="label" for="seller-persona">Persona (instruções para a IA)</label>
        <div class="template-row">
          <span class="template-hint">Começar com um modelo:</span>
          <button
            v-for="template in PERSONA_TEMPLATES"
            :key="template.label"
            type="button"
            class="btn btn-outline btn-sm"
            @click="form.persona = template.text"
          >
            {{ template.label }}
          </button>
        </div>
        <textarea
          id="seller-persona"
          v-model="form.persona"
          class="textarea"
          rows="7"
          placeholder="Descreva como esse vendedor se comporta: tom de voz, estilo de escrita, como aborda, como trata objeções…"
          required
        />
        <p class="hint">
          É a personalidade do vendedor. Ela é combinada com o contexto do produto na hora de gerar as mensagens.
        </p>
      </div>
    </form>

    <template #footer>
      <button type="button" class="btn btn-outline" @click="emit('close')">Cancelar</button>
      <button
        type="button"
        class="btn btn-primary"
        :disabled="!form.name.trim() || !form.persona.trim()"
        @click="submit"
      >
        {{ seller ? 'Salvar alterações' : 'Criar vendedor' }}
      </button>
    </template>
  </BaseModal>
</template>

<style scoped>
.picker-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}

.emoji-option {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  font-size: 17px;
  cursor: pointer;
  transition: border-color 0.12s, background-color 0.12s;
}

.emoji-option:hover {
  background: var(--surface-2);
}

.emoji-option.selected {
  border-color: var(--ink);
  box-shadow: var(--ring);
}

.color-option {
  width: 26px;
  height: 26px;
  border: 1px solid rgb(28 25 23 / 0.12);
  border-radius: 999px;
  cursor: pointer;
}

.color-option.selected {
  border-color: var(--ink);
  box-shadow: var(--ring);
}

.template-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}

.template-hint {
  font-size: 12px;
  color: var(--ink-3);
}
</style>
