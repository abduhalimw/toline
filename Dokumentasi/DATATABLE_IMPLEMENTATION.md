# TOAPP DataTable Implementation

## Overview
Komponen DataTable custom yang dibangun untuk TOAPP dengan fitur lengkap seperti search, filtering, pagination, sorting, bulk actions, dan responsive design.

## Features

### ✅ Core Features
- **Search**: Debounced search dengan delay 300ms, selalu terlihat ketika enabled
- **Pagination**: Navigation lengkap dengan page size options (10, 25, 50, 100)
- **Sorting**: Sort ascending/descending dengan visual indicators
- **Filtering**: Multiple filters dengan dropdown
- **Bulk Selection**: Select all/individual dengan bulk actions
- **Export**: Export functionality
- **Responsive**: Full responsive design dengan horizontal scroll
- **Loading State**: Loading spinner dan skeleton
- **Empty State**: Customizable empty state
- **Selection Counter**: Menampilkan jumlah data yang dipilih di footer
- **Type Safe**: Full TypeScript support

### 🎨 UI/UX Features
- Clean, modern design menggunakan shadcn/ui components
- Consistent dengan design system TOAPP
- Hover effects dan transitions
- Mobile-friendly responsive layout
- Accessibility support

## Component Interface

### Column Definition
```typescript
interface Column<T = any> {
    key: string;                    // Key dari data object
    title: string;                  // Header title
    sortable?: boolean;             // Enable sorting
    searchable?: boolean;           // Enable search (future feature)
    render?: (value: any, record: T, index: number) => React.ReactNode;
    className?: string;             // CSS classes untuk cell
    width?: string;                 // Column width
}
```

### Filter Definition
```typescript
interface Filter {
    key: string;                    // Filter key
    label: string;                  // Filter label
    options: Array<{
        value: string;
        label: string;
    }>;
    value?: string;                 // Current selected value
}
```

### Pagination Data
```typescript
interface PaginationData {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
}
```

## Usage Example

### Basic Usage
```tsx
import { DataTable, Column, Filter } from '@/components/ui/data-table';

const columns: Column<User>[] = [
    {
        key: 'name',
        title: 'Nama',
        sortable: true,
        render: (value, record) => (
            <div className="font-medium">{record.name}</div>
        ),
    },
    {
        key: 'email',
        title: 'Email',
        sortable: true,
    },
    {
        key: 'status',
        title: 'Status',
        render: (value, record) => (
            <Badge className={statusColors[record.status]}>
                {record.status}
            </Badge>
        ),
    },
];

const filters: Filter[] = [
    {
        key: 'status',
        label: 'Status',
        value: filters.status,
        options: [
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' },
        ],
    },
];

<DataTable<User>
    data={users.data}
    columns={columns}
    pagination={users}
    searchable={true}
    searchPlaceholder="Cari user..."
    searchValue={filters.search}
    onSearch={handleSearch}
    filters={filters}
    onFilterChange={handleFilterChange}
    sortField={filters.sort}
    sortOrder={filters.order as 'asc' | 'desc'}
    onSort={handleSort}
    selectable={true}
    selectedRows={selectedUsers}
    onRowSelect={handleRowSelect}
    onSelectAll={handleSelectAll}
    bulkActions={bulkActions}
    exportable={true}
    onExport={handleExport}
/>
```

### With Bulk Actions
```tsx
const bulkActions = [
    {
        key: 'activate',
        label: 'Aktifkan',
        action: (selectedRows: User[]) => {
            // Handle bulk activate
            router.post('/admin/users/bulk-action', {
                action: 'activate',
                user_ids: selectedRows.map(user => user.id),
            });
        },
    },
    {
        key: 'delete',
        label: 'Hapus',
        action: (selectedRows: User[]) => {
            if (confirm(`Hapus ${selectedRows.length} user?`)) {
                // Handle bulk delete
            }
        },
    },
];
```

## Props Documentation

### Required Props
- `data: T[]` - Array data yang akan ditampilkan
- `columns: Column<T>[]` - Definisi kolom table

### Optional Props
- `pagination?: PaginationData` - Data pagination dari backend
- `loading?: boolean` - Loading state
- `searchable?: boolean` - Enable search (default: true)
- `searchPlaceholder?: string` - Search placeholder text
- `searchValue?: string` - Current search value
- `onSearch?: (value: string) => void` - Search handler
- `filters?: Filter[]` - Array filter options
- `onFilterChange?: (key: string, value: string) => void` - Filter change handler
- `sortField?: string` - Current sort field
- `sortOrder?: 'asc' | 'desc'` - Current sort order
- `onSort?: (field: string, order: 'asc' | 'desc') => void` - Sort handler
- `selectable?: boolean` - Enable row selection
- `selectedRows?: any[]` - Selected rows array
- `onRowSelect?: (row: T) => void` - Row selection handler
- `onSelectAll?: () => void` - Select all handler
- `bulkActions?: BulkAction[]` - Bulk action definitions
- `exportable?: boolean` - Show export button
- `onExport?: () => void` - Export handler
- `emptyState?: React.ReactNode` - Custom empty state component
- `className?: string` - CSS classes untuk card wrapper
- `tableClassName?: string` - CSS classes untuk table
- `containerClassName?: string` - CSS classes untuk container

## Integration dengan Laravel Backend

### Expected Pagination Format
Backend harus mengembalikan data dengan format Laravel pagination:
```php
return response()->json([
    'data' => $users->items(),
    'current_page' => $users->currentPage(),
    'last_page' => $users->lastPage(),
    'per_page' => $users->perPage(),
    'total' => $users->total(),
    'from' => $users->firstItem(),
    'to' => $users->lastItem(),
    'links' => $users->linkCollection()->toArray(),
]);
```

### URL Parameters
DataTable akan generate URL parameters:
- `search` - Search term
- `sort` - Sort field
- `order` - Sort order (asc/desc)
- `per_page` - Items per page
- `page` - Current page
- Custom filter keys

### Backend Controller Example
```php
public function index(Request $request)
{
    $query = User::query();
    
    // Search
    if ($request->search) {
        $query->where(function($q) use ($request) {
            $q->where('name', 'like', "%{$request->search}%")
              ->orWhere('email', 'like', "%{$request->search}%");
        });
    }
    
    // Filters
    if ($request->status) {
        $query->where('status', $request->status);
    }
    
    if ($request->role) {
        $query->whereHas('roles', function($q) use ($request) {
            $q->where('name', $request->role);
        });
    }
    
    // Sorting
    if ($request->sort) {
        $query->orderBy($request->sort, $request->order ?? 'asc');
    }
    
    $users = $query->with('roles')->paginate($request->per_page ?? 25);
    
    return inertia('Admin/Users/Index', [
        'users' => $users,
        'filters' => $request->only(['search', 'status', 'role', 'sort', 'order']),
        // ... other data
    ]);
}
```

## Responsive Design

### Mobile Optimizations
- Horizontal scroll untuk table pada mobile
- Stacked toolbar pada mobile
- Responsive pagination
- Touch-friendly controls

### Breakpoints
- `sm`: 640px+ - Inline filters dan toolbar
- `lg`: 1024px+ - Full desktop layout
- Mobile: Stack layout untuk space efficiency

## Performance Considerations

### Optimizations
- Debounced search (300ms delay)
- Efficient re-renders dengan useCallback
- Type-safe implementations
- Minimal re-renders pada state changes

### Memory Management
- Proper cleanup untuk timers
- Efficient comparison untuk selectedRows
- Avoid excessive re-renders

## Styling & Customization

### CSS Classes
DataTable menggunakan Tailwind CSS dan shadcn/ui design tokens:
- Consistent spacing dan typography
- Dark mode support
- Hover states dan transitions
- Focus states untuk accessibility

### Customization Options
- Custom empty state components
- Custom cell renderers
- Flexible className props
- Theme-aware design

## Best Practices

### Column Definition
```tsx
// ✅ Good: Specific render functions
{
    key: 'status',
    title: 'Status',
    render: (value, record) => (
        <Badge variant={record.status === 'active' ? 'success' : 'secondary'}>
            {record.status}
        </Badge>
    ),
}

// ❌ Avoid: Complex logic dalam render
{
    key: 'user',
    title: 'User',
    render: (value, record) => {
        // Too much logic here
        const userData = complexUserProcessing(record);
        return <ComplexUserComponent {...userData} />;
    },
}
```

### Handler Functions
```tsx
// ✅ Good: Memoized handlers
const handleSearch = useCallback((value: string) => {
    router.get('/admin/users', { ...filters, search: value }, {
        preserveState: true,
        replace: true,
    });
}, [filters]);

// ✅ Good: Type-safe bulk actions
const bulkActions = [
    {
        key: 'delete',
        label: 'Hapus',
        action: (selectedRows: User[]) => {
            const userIds = selectedRows.map(user => user.id);
            // Handle deletion
        },
    },
];
```

## Migration dari Table Lama

### Before (Old Implementation)
```tsx
// Manual table dengan banyak boilerplate
<Card className="p-6">
    <div className="flex items-center space-x-4 mb-4">
        <Input placeholder="Search..." onChange={handleSearch} />
        <Select onValueChange={handleFilter}>
            <SelectTrigger>
                <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
                {/* Manual filter options */}
            </SelectContent>
        </Select>
    </div>
    
    <Table>
        <TableHeader>
            {/* Manual header dengan sort logic */}
        </TableHeader>
        <TableBody>
            {/* Manual rows dengan selection logic */}
        </TableBody>
    </Table>
    
    {/* Manual pagination */}
</Card>
```

### After (DataTable Implementation)
```tsx
// Clean, declarative approach
<DataTable<User>
    data={users.data}
    columns={columns}
    pagination={users}
    searchable={true}
    filters={filters}
    onSearch={handleSearch}
    onFilterChange={handleFilterChange}
    selectable={true}
    bulkActions={bulkActions}
/>
```

## Future Enhancements

### Planned Features
- [ ] Column resizing
- [ ] Column reordering
- [ ] Advanced filtering (date ranges, multi-select)
- [ ] Virtual scrolling untuk large datasets
- [ ] CSV/Excel export options
- [ ] Saved filters/presets
- [ ] Column visibility toggle
- [ ] Row grouping
- [ ] Inline editing

### Performance Improvements
- [ ] Virtual scrolling implementation
- [ ] Lazy loading untuk large datasets
- [ ] Optimistic updates untuk bulk actions
- [ ] Caching strategy untuk filter options

## Troubleshooting

### Common Issues

#### 1. Search Form Not Visible
**Solution**: Pastikan prop `searchable={true}` dan toolbar akan muncul otomatis

#### 2. Selection Counter Not Showing
**Solution**: Footer pagination akan selalu muncul ketika ada pagination data, dan counter "X data dipilih" akan muncul ketika `selectable={true}` dan ada item yang dipilih

#### 3. TypeScript Errors
```
Element implicitly has an 'any' type because expression of type 'string' can't be used to index type 'unknown'.
```
**Solution**: Use type assertion `(row as any)[column.key]` atau definisikan proper types

#### 4. Pagination Not Working
**Check**: 
- Backend returns proper pagination format
- URL parameters properly handled
- Inertia preserveState settings

#### 5. Search Not Debouncing
**Check**:
- useEffect dependencies
- Timer cleanup
- searchValue vs searchTerm state

#### 6. Bulk Actions Not Working
**Check**:
- selectedRows array format
- Action function signatures
- Server-side bulk action endpoints

### Debug Tips
1. Check browser Network tab untuk API calls
2. Console.log pagination data structure
3. Verify filter values dan handlers
4. Test responsive behavior dengan device tools

## Conclusion

DataTable component menyediakan solusi lengkap untuk data presentation di TOAPP dengan:
- Type-safe implementation
- Consistent design system
- Performance optimizations
- Future-proof architecture
- Easy maintenance dan extensibility

Komponen ini mengurangi boilerplate code significantly dan menyediakan developer experience yang lebih baik untuk implementasi table features di seluruh aplikasi. 
