from django.db import models
from django.contrib.auth.models import User


class Project(models.Model):
    """Modelo para proyectos de animación de logos"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    name = models.CharField(max_length=255)
    logo_svg = models.TextField(blank=True, null=True)
    logo_image = models.ImageField(upload_to='logos/', blank=True, null=True)
    animation_settings = models.JSONField(default=dict)
    properties = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.name


class AnimationTemplate(models.Model):
    """Modelo para plantillas de animación"""
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=100)
    animation_code = models.CharField(max_length=100)
    settings = models.JSONField(default=dict)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.name

