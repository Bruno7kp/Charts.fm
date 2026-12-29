<template>
  <b-card class="border-0 shadow-sm text-center"
          :bg-variant="theme === 'light' ? 'white' : 'dark'"
          :text-variant="theme === 'light' ? 'dark' : 'white'">
    <h6 class="mb-2">{{ $t("zerocharts.title") }}</h6>
    <p class="small mb-3">{{ $t("zerocharts.text") }}</p>
    <a href="https://zerocharts.com.br/?utm_source=chartsfm&utm_medium=cta"
       target="_blank" rel="noopener" class="btn btn-sm btn-outline-danger">
      {{ $t("zerocharts.button") }}
    </a>
  </b-card>
</template>

<script lang="ts">
import { Vue } from 'vue-property-decorator';

export default Vue.extend({
  name: 'ZeroChartsCta',
  computed: {
    theme(): string {
      return this.$store.getters.getTheme;
    },
  },
});
</script>
