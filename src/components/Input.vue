<template>
    <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">
            <!-- Texto de etiqueta -->
            <slot/>

        </label>

        <input
            class="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-600"
            :type
            :value
            :disabled
        >
    </div>
</template>

<script>
export default {
    name: 'Input',
    props: {
        disabled: {
            type: String,
            default: null
        },
        value: {
            type: String,
            default: ''
        },
        type: {
            type: String,
            default: 'text'
        }
    }
}
</script>