export interface ICategory {
    name: string;
    slug: string;
    thumbnail?: string;
    description?: string;
    metaTitle?: string;
    metaDescription?: string;
    visibility: boolean;
    order: number;
}
