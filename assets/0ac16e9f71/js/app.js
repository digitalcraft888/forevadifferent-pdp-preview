import './shell.js';
import './drawer.js';
import * as buybox from './buybox.js';
import './gallery.js';
import './sizeguide.js';
import './bundle.js';
import './sections.js';
import './pin.js';
import { track, t, data } from './util.js';

buybox.init();
track('view_item', { currency: data.config.currency, value: data.product.variants[0].price / 100, items: [{ item_id: data.product.sku, item_name: data.product.title }] });
