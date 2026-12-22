import IndexField from './components/IndexField.vue'
import DetailField from './components/DetailField.vue'
import FormField from './components/FormField.vue'
import { createPinia } from 'nova-file-manager'

Nova.booting((app, store) => {
    app.use(createPinia());

    app.component('index-nova-markdown', IndexField)
    app.component('detail-nova-markdown', DetailField)
    app.component('form-nova-markdown', FormField)
})
