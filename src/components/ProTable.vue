<template>
  <div class="pro-table">
    <el-table
      :data="data"
      :loading="loading"
      :row-key="rowKey"
      stripe
      style="width: 100%"
      v-bind="extraTableProps"
      @selection-change="(rows) => emit('selection-change', rows)"
    >
      <el-table-column v-if="showSelection" type="selection" width="50" />
      <el-table-column v-if="showIndex" type="index" :label="indexLabel" width="60" />
      <template v-for="(col, idx) in normalizedColumns" :key="col.key">
        <el-table-column
          :prop="col.prop"
          :label="col.label"
          :width="col.width"
          :min-width="col.minWidth"
          :fixed="col.fixed"
          :show-overflow-tooltip="col.showOverflowTooltip !== undefined ? col.showOverflowTooltip : undefined"
        >
          <template #default="scope">
            <slot
              :name="col.slot || `col-${idx}`"
              :row="scope.row"
              :index="scope.$index"
              :col="col"
            >
              <template v-if="col.formatter">{{ col.formatter(scope.row, scope.$index) }}</template>
              <template v-else-if="!col.slot">{{ scope.row[col.prop] }}</template>
            </slot>
          </template>
        </el-table-column>
      </template>
      <slot />
    </el-table>
    <el-pagination
      v-if="showPagination"
      class="pro-table__pagination"
      :current-page="page"
      :page-size="pageSize"
      :page-sizes="pageSizes"
      :total="total"
      :layout="paginationLayout"
      background
      @current-change="(p) => emit('page-change', p)"
      @size-change="(s) => emit('size-change', s)"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  /** 表格数据 */
  data: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  /**
   * 列配置，每项支持：
   * { prop, label, width, minWidth, fixed, showOverflowTooltip, formatter(row, index), slot(插槽名，可覆盖默认渲染) }
   * 也可以传纯字符串 'prop'，等价于 { prop, label: prop }
   */
  columns: { type: Array, required: true },
  total: { type: Number, default: 0 },
  page: { type: Number, default: 1 },
  pageSize: { type: Number, default: 10 },
  pageSizes: { type: Array, default: () => [10, 20, 50, 100] },
  showPagination: { type: Boolean, default: true },
  paginationLayout: { type: String, default: 'total, sizes, prev, pager, next, jumper' },
  showSelection: { type: Boolean, default: false },
  showIndex: { type: Boolean, default: false },
  indexLabel: { type: String, default: '序号' },
  rowKey: { type: String, default: 'id' },
  /** 透传给 el-table 的其他属性 */
  extraTableProps: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['page-change', 'size-change', 'selection-change'])

const normalizedColumns = computed(() =>
  props.columns.map((col, i) => {
    if (typeof col === 'string') return { key: col, prop: col, label: col, slot: `col-${i}` }
    return {
      key: col.key || col.prop || `col-${i}`,
      prop: col.prop,
      label: col.label,
      width: col.width,
      minWidth: col.minWidth,
      fixed: col.fixed,
      showOverflowTooltip: col.showOverflowTooltip,
      formatter: col.formatter,
      slot: col.slot,
    }
  })
)

defineExpose({})
</script>

<style scoped>
.pro-table {
  width: 100%;
}
.pro-table__pagination {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>