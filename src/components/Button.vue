<template>
    <component
        :is="to ? 'RouterLink' : 'button'"
        :to="to || undefined"
        :type="to ? undefined : type"
        :class="[baseClasses, variantClasses]"
        :title="title">

        <slot>Click aquí</slot>
    </component>
</template>

<script>
import { RouterLink } from 'vue-router';

export default {
    name: 'BaseButton',
    components: {
        RouterLink
    },
    props: {
        variant: {
            type: String,
            default: 'primary',
        },
        to: {
            type: String,
            default: '',
        },
        title: {
            type: String,
            default: 'Título de botón',
        },
        type: {
            type: String,
            default: 'button'
        }
    },
    computed: {
        baseClasses() {
            return 'py-2.5 px-4 font-semibold rounded-full transition cursor-pointer flex gap-2 justify-center items-center';
        },
        variantClasses() {
            const variants = {
                primary:   'bg-blue-600 text-white hover:bg-blue-700',
                secondary: 'bg-gray-500 text-white hover:bg-gray-600',
                text:      'bg-transparent text-blue-500 hover:underline px-0 py-0',
                danger:    'bg-red-500 text-white hover:bg-red-600',
            };
            return variants[this.variant] || variants.primary;
        },
    },
};
</script>
