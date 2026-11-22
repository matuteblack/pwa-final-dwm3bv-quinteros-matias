<template>
    <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
        @click.self="$emit('cancel')"
    >
        <div
            class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
        >
            <h2 id="confirm-modal-title" class="text-lg font-semibold text-gray-900">{{ title }}</h2>
            <p class="mt-2 text-sm text-gray-600">{{ message }}</p>

            <div class="mt-6 flex justify-end gap-2">
                <Button v-if="cancelText" variant="secondary" @click="$emit('cancel')">{{ cancelText }}</Button>
                <Button ref="confirmButton" :variant="variant" @click="$emit('confirm')">{{ confirmText }}</Button>
            </div>
        </div>
    </div>
</template>

<script>
import Button from './Button.vue';

export default {
    name: 'ConfirmModal',
    components: { Button },
    props: {
        open: { type: Boolean, default: false },
        title: { type: String, default: '' },
        message: { type: String, default: '' },
        confirmText: { type: String, default: 'Aceptar' },
        cancelText: { type: String, default: 'Cancelar' },
        variant: { type: String, default: 'danger' }
    },
    emits: ['confirm', 'cancel'],
    watch: {
        open(isOpen) {
            if (isOpen) {
                window.addEventListener('keydown', this.onKeydown);
            } else {
                window.removeEventListener('keydown', this.onKeydown);
            }
        }
    },
    beforeUnmount() {
        window.removeEventListener('keydown', this.onKeydown);
    },
    methods: {
        onKeydown(event) {
            if (event.key === 'Escape') {
                this.$emit('cancel');
            }
        }
    }
};
</script>
