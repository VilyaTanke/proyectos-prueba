from rest_framework import serializers
from .models import Project, AnimationTemplate


class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = ['id', 'name', 'logo_svg', 'logo_image', 'animation_settings', 
                  'properties', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class AnimationTemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = AnimationTemplate
        fields = ['id', 'name', 'description', 'category', 'animation_code', 
                  'settings', 'is_active']

