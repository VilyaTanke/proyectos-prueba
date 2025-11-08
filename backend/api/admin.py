from django.contrib import admin
from .models import Project, AnimationTemplate


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ['name', 'user', 'created_at', 'updated_at']
    list_filter = ['created_at', 'updated_at']
    search_fields = ['name']


@admin.register(AnimationTemplate)
class AnimationTemplateAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'animation_code', 'is_active']
    list_filter = ['category', 'is_active']
    search_fields = ['name', 'description']

