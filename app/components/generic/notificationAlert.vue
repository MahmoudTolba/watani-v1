<script setup>

const auth = useAuthStore();
const { alerts } = storeToRefs(auth);



const removeItem = (index) => alerts.value.splice(index, 1);

</script>

<template>
    <div class="notification_alert p-3 cursor-pointer" ref="alert">
        <div @click="() => {
            navigateTo('/notifications');
            removeItem(index);
        }" v-for="(item, index) in alerts" :key="index" class="relative item_alert flex items-center between">
            <img src="~/../public/icons/notification-bell.svg" alt="" aria-hidden="true" />
            <div class="flex flex-col gap-0.5">
                <span class="text-[14px] font-semibold">{{ item?.notification?.title }}</span>
                <span class="text-[13px] text-gray-600">{{ item?.notification?.body }}</span>
            </div>
            <div class="absolute top-3 left-3 cursor-pointer" :id="`notification-item-${index}`"
                @click.prevent.stop="removeItem(index)">
                <img src="~/../public/icons/delete.svg" alt="" aria-hidden="true" class="w-4 h-4" />
            </div>
        </div>
    </div>
</template>

<style scoped lang="scss">
.notification_alert {
    position: fixed;
    top: 0;
    z-index: 999;
    display: flex;
    flex-direction: column;
    gap: 15px;
}

.item_alert {
    display: flex;
    align-items: center;
    background-color: #fff;
    color: #333;
    padding: 10px;
    border-radius: 5px;
    width: 300px;
    gap: 10px;
    animation: comeDown 0.5s ease;
    transition: 0.3s all ease;
    box-shadow: 0 0 5px #ddc;
}

.fade_out_reverse {
    animation: comeUp 0.5s ease;
}

.defualt-link {
    color: unset;
}

.fa-bell {
    width: 40px;
    height: 40px;
    text-align: center;
    color: #fff;
    line-height: 40px;
    border-radius: 7px;
    display: block;
    flex-shrink: 0;
}

.text-title {
    width: 200px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.text_body {
    width: 200px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 600;
}

@keyframes comeUp {
    0% {
        transform: translateY(0);
    }

    100% {
        transform: translateY(-100%);
    }
}

@keyframes comeDown {
    0% {
        transform: translateY(-100%);
    }

    100% {
        transform: translateY(0);
    }
}
</style>